import { LightningElement, api } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import getWorkspace from '@salesforce/apex/AccountPlanController.getWorkspace';
import saveContactRatings from '@salesforce/apex/AccountPlanController.saveContactRatings';
import saveAnalysis from '@salesforce/apex/AccountPlanController.saveAnalysis';
import saveTask from '@salesforce/apex/AccountPlanController.saveTask';
import deleteTask from '@salesforce/apex/AccountPlanController.deleteTask';
import closeTask from '@salesforce/apex/AccountPlanController.closeTask';
import reopenTask from '@salesforce/apex/AccountPlanController.reopenTask';

import getSalesTrend from '@salesforce/apex/AccountPlanController.getSalesTrend';
import saveROItem from '@salesforce/apex/AccountPlanController.saveROItem';
import deleteROItem from '@salesforce/apex/AccountPlanController.deleteROItem';
import saveTradeTerms from '@salesforce/apex/AccountPlanController.saveTradeTerms';

// Fixed Trade Terms rows; numeric rows get a calculated Change
const TRADE_TERMS = [
    { term: 'Payment terms (days)', numeric: true },
    { term: 'Early payment discount %', numeric: true },
    { term: 'On-invoice discount %', numeric: true },
    { term: 'Off-invoice / year-end rebate %', numeric: true },
    { term: 'Early order / pre-season discount %', numeric: true },
    { term: 'Price list / price protection', numeric: false },
    { term: 'Delivery terms', numeric: false },
    { term: 'Marketing / co-op fund', numeric: false },
    { term: 'Returns policy', numeric: false },
    { term: 'Other', numeric: false }
];
const SWOT_NAMES = ['strengths', 'weaknesses', 'opportunities', 'threats'];
const RELATES_TO_TYPE_OPTIONS = [
    { label: '--None--', value: '' },
    { label: 'Competitor', value: 'Competitor' },
    { label: 'R&O item', value: 'RO item' }
];

const TREND_VIEW_OPTIONS = [
    { label: 'Month', value: 'month' },
    { label: 'Quarter', value: 'quarter' }
];
const YEAR_COLORS = ['#9bb7d4', '#0176d3', '#032d60'];
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const STATUS_OPTIONS = ['Planned', 'In Progress', 'Done', 'Postponed'].map((v) => ({ label: v, value: v }));
const TYPE_OPTIONS = [
    { label: 'National', value: 'National' },
    { label: 'Personal', value: 'Personal' }
];

export default class AccountPlanWorkspace extends LightningElement {
    @api recordId;

    isLoading = true;
    errorMessage;
    plan = {};
    lastYear;
    contacts = [];
    offers = [];
    tasks = [];
    nationalTasks = [];
    taskForm;
    collapsed = {};
    trend;
    trendError;
    trendView = 'month';
    isPreview = false;

    roSections = [];
    roItems = [];
    roForm;
    tradeRows = [];
    relatesToTypeOptions = RELATES_TO_TYPE_OPTIONS;

    statusOptions = STATUS_OPTIONS;
    typeOptions = TYPE_OPTIONS;

    connectedCallback() {
        this.load();
    }

    async load() {
        this.isLoading = true;
        this.errorMessage = undefined;
        try {
            const data = await getWorkspace({ planId: this.recordId });
            this.plan = { ...data.plan };
            this.lastYear = data.lastYear;
            this.contacts = data.contacts.map((c) => this.decorateContact(c));
            this.offers = data.offers.map((o) => ({ ...o }));
            this.tasks = data.tasks.map((t) => this.decorateTask(t));
            this.nationalTasks = data.nationalTasks;
            this.roSections = data.roSections || [];
            this.roItems = data.roItems || [];
            this.tradeRows = this.buildTradeRows(data.tradeTerms || []);
            await this.loadTrend();
        } catch (e) {
            this.errorMessage = this.messageOf(e);
        } finally {
            this.isLoading = false;
        }
    }

    // ---------- preview with sample data (nothing is saved) ----------
    handleShowPreview() {
        const yr = new Date().getFullYear();
        this.isPreview = true;
        this.errorMessage = undefined;
        this.plan = {
            planId: 'sample', accountName: 'Sample Distributor Ltd', year: String(yr),
            distributorPotential: 5000000, estimatedSales: 3200000, shareOfWallet: 40, growthPercent: 12, targetSales: 3584000
        };
        this.lastYear = { year: String(yr - 1), distributorPotential: 4800000, estimatedSales: 2900000, lastYearSales: 2850000, shareOfWallet: 38 };
        this.contacts = [
            { contactId: 'c1', name: 'Anna Keller', title: 'Purchasing Director', email: 'anna@example.com', phone: '+1 555 0101', rating: 8, influence: 9, comments: 'Key decision maker' },
            { contactId: 'c2', name: 'Marco Rossi', title: 'Sales Manager', email: 'marco@example.com', rating: 5, influence: 6, comments: 'Open to new brands' },
            { contactId: 'c3', name: 'Li Wei', title: 'Agronomist', rating: 3, influence: 4, comments: 'Prefers competitor' }
        ].map((c) => this.decorateContact(c));
        this.offers = [
            { offerId: 'o1', competitorName: 'AgroCorp', shareOfWallet: 35, plannedShareGain: 5 },
            { offerId: 'o2', competitorName: 'GreenField', shareOfWallet: 25, plannedShareGain: 3 }
        ];
        this.nationalTasks = [];
        this.roSections = [
            { sectionId: 's1', name: 'Strengths', polarity: 'Positive', showScores: true, fields: [] },
            { sectionId: 's2', name: 'Weaknesses', polarity: 'Negative', showScores: true, fields: [] },
            { sectionId: 's3', name: 'Opportunities', polarity: 'Positive', showScores: true, fields: [] },
            { sectionId: 's4', name: 'Threats', polarity: 'Negative', showScores: true, fields: [] },
            { sectionId: 's5', name: 'Risks', polarity: 'Negative', showScores: true, fields: [] }
        ];
        this.roItems = [
            { itemId: 'r1', sectionId: 's1', sectionName: 'Strengths', title: 'Strong agronomy network', probability: 4, effectivity: 4, score: 16, comments: 'Trusted by growers' },
            { itemId: 'r2', sectionId: 's2', sectionName: 'Weaknesses', title: 'Low insecticide share', probability: 3, effectivity: 2, score: 6 },
            { itemId: 'r3', sectionId: 's3', sectionName: 'Opportunities', title: 'New biologicals range', probability: 3, effectivity: 5, score: 15 },
            { itemId: 'r4', sectionId: 's4', sectionName: 'Threats', title: 'Generic price pressure', probability: 5, effectivity: 4, score: 20 },
            { itemId: 'r5', sectionId: 's5', sectionName: 'Risks', title: 'Credit limit exceeded', probability: 2, effectivity: 5, score: 10 }
        ];
        this.tradeRows = this.buildTradeRows([
            { term: 'Payment terms (days)', currentYear: '60', proposedNextYear: '45', estImpact: -30 },
            { term: 'On-invoice discount %', currentYear: '3', proposedNextYear: '4', estImpact: 25, comments: 'Volume bonus' }
        ]);
        this.tasks = [
            { taskId: 't1', level: 'Mission', taskType: 'Personal', description: 'Grow cereal herbicide share', status: 'In Progress', dueDate: yr + '-09-30', priorityName: 'High' },
            { taskId: 't2', parentId: 't1', parentName: 'Grow cereal herbicide share', taskType: 'National', nationalTaskName: 'Run autumn field demos', status: 'Done', dueDate: yr + '-03-31' },
            { taskId: 't3', parentId: 't1', parentName: 'Grow cereal herbicide share', taskType: 'Personal', description: 'Agree volume rebate', status: 'Planned', dueDate: yr + '-06-15' }
        ].map((t) => this.decorateTask(t));
        const years = [yr - 2, yr - 1, yr];
        const monthly = [];
        years.forEach((y, i) => {
            for (let m = 1; m <= 12; m++) {
                monthly.push({ year: y, month: m, amount: Math.round((180000 + i * 25000) * (1 + 0.3 * Math.sin(m / 2))) });
            }
        });
        const products = [];
        years.forEach((y, i) => {
            products.push({ productName: 'Herbicide A', year: y, amount: 400000 + i * 60000 });
            products.push({ productName: 'Fungicide B', year: y, amount: 300000 - i * 30000 });
        });
        this.trendError = undefined;
        this.trend = { years, monthly, products };
    }
    handleExitPreview() {
        this.isPreview = false;
        this.load();
    }

    // ---------- view models ----------
    decorateContact(c) {
        let badge = 'slds-badge';
        if (c.rating >= 7) {
            badge = 'slds-badge slds-theme_success';
        } else if (c.rating >= 4) {
            badge = 'slds-badge slds-theme_warning';
        } else if (c.rating >= 1) {
            badge = 'slds-badge slds-theme_error';
        }
        return {
            ...c,
            badgeClass: badge,
            hasRating: c.rating !== null && c.rating !== undefined,
            hasInfluence: c.influence !== null && c.influence !== undefined,
            influenceClass:
                c.influence >= 7 ? 'slds-badge slds-theme_success' : c.influence >= 4 ? 'slds-badge slds-theme_warning' : 'slds-badge slds-theme_error',
            // '+' when the contact has email or phone to show in the popup, '-' otherwise
            detailsIndicator: c.email || c.phone ? '+' : '-',
            mailto: c.email ? 'mailto:' + c.email : undefined,
            tel: c.phone ? 'tel:' + c.phone : undefined
        };
    }

    decorateTask(t) {
        const isPersonal = t.taskType === 'Personal';
        return {
            ...t,
            displayName: t.taskType === 'National' ? t.nationalTaskName : t.description,
            hasParent: !!t.parentName,
            // Tooltip text that ties the task to its mission
            tooltip: t.parentName ? 'Mission: ' + t.parentName : undefined,
            canPromote: isPersonal && t.promotionStatus !== 'Approved'
        };
    }

    statusBadgeClass(status) {
        if (status === 'Done') {
            return 'slds-badge slds-theme_success';
        }
        if (status === 'In Progress') {
            return 'slds-badge slds-theme_warning';
        }
        return 'slds-badge';
    }

    // Flat, ordered rows for the Action Plan hierarchy: mission > task > step, then tasks without mission
    get planRows() {
        const childrenOf = {};
        this.tasks.forEach((t) => {
            if (t.parentId) {
                (childrenOf[t.parentId] = childrenOf[t.parentId] || []).push(t);
            }
        });
        const byId = {};
        this.tasks.forEach((t) => {
            byId[t.taskId] = t;
        });
        const rows = [];
        const pushSteps = (t, indent) => {
            (t.steps || []).forEach((s) => {
                rows.push({
                    key: s.stepId, isStep: true, isGroup: false, isMission: false, isTask: false, editable: false,
                    label: s.stepName, indentClass: indent, dueDate: s.dueDate, status: s.status,
                    statusClass: this.statusBadgeClass(s.status)
                });
            });
        };
        // Priority is inherited from the mission when the task has none of its own
        const priorityOf = (t) => t.priorityName || (t.parentId && byId[t.parentId] ? byId[t.parentId].priorityName : undefined);
        const pushTask = (t) => {
            rows.push({
                key: t.taskId, isTask: true, isMission: false, isGroup: false, isStep: false, editable: true,
                taskId: t.taskId, label: t.displayName, tooltip: t.tooltip, hasParent: t.hasParent, parentName: t.parentName,
                indentClass: 'slds-p-left_large', taskType: t.taskType, dueDate: t.dueDate, status: t.status,
                statusClass: this.statusBadgeClass(t.status), priority: priorityOf(t),
                relatesToType: t.relatesToType, relatesTo: t.relatesTo, hasRelatesTo: !!t.relatesTo,
                isPersonal: t.taskType === 'Personal', pending: t.promotionStatus === 'Pending Approval',
                isDone: t.status === 'Done', canClose: t.status !== 'Done'
            });
            pushSteps(t, 'slds-p-left_x-large');
        };
        const missions = this.tasks.filter((t) => t.level === 'Mission' || childrenOf[t.taskId]);
        const missionIds = new Set(missions.map((m) => m.taskId));
        missions.forEach((m) => {
            const kids = childrenOf[m.taskId] || [];
            const done = kids.filter((k) => k.status === 'Done').length;
            const pct = kids.length ? Math.round((done * 100) / kids.length) : 0;
            const open = !this.collapsed[m.taskId];
            rows.push({
                key: m.taskId, isMission: true, isTask: false, isGroup: false, isStep: false, editable: true,
                taskId: m.taskId, label: m.displayName, dueDate: m.dueDate, status: m.status, indentClass: '',
                rowClass: 'mission-row', priority: m.priorityName, relatesToType: m.relatesToType, relatesTo: m.relatesTo,
                hasRelatesTo: !!m.relatesTo, toggleIcon: open ? 'utility:chevrondown' : 'utility:chevronright',
                toggleLabel: (open ? 'Collapse ' : 'Expand ') + m.displayName,
                progressText: done + ' of ' + kids.length + ' tasks done · ' + pct + '%',
                progressStyle: 'width:' + pct + '%'
            });
            if (open) {
                pushSteps(m, 'slds-p-left_large');
                kids.forEach(pushTask);
            }
        });
        const loose = this.tasks.filter(
            (t) => !missionIds.has(t.taskId) && !(t.parentId && byId[t.parentId])
        );
        if (loose.length && missions.length) {
            const open = !this.collapsed.loose;
            rows.push({
                key: 'loose', isGroup: true, isMission: false, isTask: false, isStep: false, taskId: 'loose',
                rowClass: 'mission-row', label: 'Tasks without mission',
                toggleIcon: open ? 'utility:chevrondown' : 'utility:chevronright',
                toggleLabel: (open ? 'Collapse ' : 'Expand ') + 'tasks without mission'
            });
            if (open) {
                loose.forEach(pushTask);
            }
        } else {
            loose.forEach(pushTask);
        }
        return rows;
    }

    get cardTitle() {
        return 'Action Plan · ' + (this.plan.accountName || '') + ' – ' + (this.plan.year || '');
    }
    get missionOptions() {
        const none = [{ label: '--None--', value: '' }];
        return none.concat(
            this.tasks.filter((t) => t.level === 'Mission').map((t) => ({ label: t.displayName, value: t.taskId }))
        );
    }
    get isMissionForm() {
        return !!this.taskForm && this.taskForm.level === 'Mission';
    }
    get showMissionPicker() {
        return !!this.taskForm && this.taskForm.level !== 'Mission';
    }

    get hasLastYear() {
        return !!this.lastYear;
    }
    get hasContacts() {
        return this.contacts.length > 0;
    }
    get hasOffers() {
        return this.offers.length > 0;
    }
    get hasTasks() {
        return this.tasks.length > 0;
    }
    get hasError() {
        return !!this.errorMessage;
    }
    get showTaskForm() {
        return !!this.taskForm;
    }
    get isNationalTask() {
        return !!this.taskForm && this.taskForm.taskType === 'National';
    }
    get isPersonalTask() {
        return !!this.taskForm && this.taskForm.taskType === 'Personal';
    }
    get nationalOptions() {
        return this.nationalTasks.map((n) => ({ label: n.name + (n.details ? ' - ' + n.details : ''), value: n.nationalTaskId }));
    }
    get offerOptions() {
        const none = [{ label: '--None--', value: '' }];
        return none.concat(this.offers.map((o) => ({ label: o.competitorName, value: o.offerId })));
    }
    get formTitle() {
        const kind = this.taskForm && this.taskForm.level === 'Mission' ? 'mission' : 'task';
        return (this.taskForm && this.taskForm.taskId ? 'Edit ' : 'New ') + kind;
    }

    // ---------- who is who ----------
    selectedContactId;
    contactForm;

    get selectedContact() {
        return this.contacts.find((c) => c.contactId === this.selectedContactId);
    }
    handleOpenContact(event) {
        event.preventDefault();
        this.selectedContactId = event.currentTarget.dataset.id;
    }
    handleCloseContact() {
        this.selectedContactId = undefined;
    }
    handleEditContact(event) {
        const c = this.contacts.find((x) => x.contactId === event.currentTarget.dataset.id);
        if (c) {
            this.contactForm = { contactId: c.contactId, name: c.name, rating: c.rating, influence: c.influence, comments: c.comments };
        }
    }
    handleContactFormChange(event) {
        const field = event.target.dataset.field;
        const value = field === 'comments' ? event.target.value : event.target.value === '' ? null : Number(event.target.value);
        this.contactForm = { ...this.contactForm, [field]: value };
    }
    handleCancelContact() {
        this.contactForm = undefined;
    }
    async handleSaveContact() {
        const valid = Array.from(this.template.querySelectorAll('.contact-input')).every((i) => i.reportValidity());
        if (!valid) {
            return;
        }
        const f = this.contactForm;
        await this.run(async () => {
            await saveContactRatings({
                ratings: [{ contactId: f.contactId, rating: f.rating, influence: f.influence, comments: f.comments, planId: this.recordId }]
            });
            this.contacts = this.contacts.map((c) =>
                c.contactId === f.contactId ? this.decorateContact({ ...c, rating: f.rating, influence: f.influence, comments: f.comments }) : c
            );
            this.contactForm = undefined;
        }, 'Contact saved');
    }

    // ---------- analysis ----------
    handlePlanChange(event) {
        const value = event.target.value === '' ? null : Number(event.target.value);
        this.plan = { ...this.plan, [event.target.dataset.field]: value };
    }
    handleOfferChange(event) {
        const { id, field } = event.target.dataset;
        const value = event.target.value === '' ? null : Number(event.target.value);
        this.offers = this.offers.map((o) => (o.offerId === id ? { ...o, [field]: value } : o));
    }
    async handleSaveAnalysis() {
        await this.run(async () => {
            await saveAnalysis({
                plan: {
                    planId: this.plan.planId,
                    distributorPotential: this.plan.distributorPotential,
                    estimatedSales: this.plan.estimatedSales,
                    shareOfWallet: this.plan.shareOfWallet,
                    growthPercent: this.plan.growthPercent
                },
                offers: this.offers.map((o) => ({
                    offerId: o.offerId,
                    shareOfWallet: o.shareOfWallet,
                    plannedShareGain: o.plannedShareGain
                }))
            });
        }, 'Analysis saved');
    }

    // ---------- work plan ----------
    handleToggleGroup(event) {
        const id = event.currentTarget.dataset.id;
        this.collapsed = { ...this.collapsed, [id]: !this.collapsed[id] };
    }
    handleNewMission() {
        this.handleNewTask();
        this.taskForm = { ...this.taskForm, taskType: 'Personal', level: 'Mission' };
    }
    handleNewTask() {
        this.taskForm = {
            taskId: null,
            planId: this.recordId,
            level: 'Task',
            parentId: null,
            taskType: 'National',
            nationalTaskId: null,
            description: '',
            dueDate: null,
            status: 'Planned',
            offerId: null,
            applyToNational: false,
            comments: ''
        };
    }
    handleEditTask(event) {
        const t = this.tasks.find((x) => x.taskId === event.target.dataset.id);
        if (t) {
            this.taskForm = { ...t };
        }
    }
    handleCancelTask() {
        this.taskForm = undefined;
    }
    handleFormChange(event) {
        const field = event.target.dataset.field;
        const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
        this.taskForm = { ...this.taskForm, [field]: value === '' ? null : value };
    }
    async handleSaveTask() {
        const inputs = this.template.querySelectorAll('.task-input');
        const valid = Array.from(inputs).every((i) => i.reportValidity());
        if (!valid) {
            return;
        }
        await this.run(async () => {
            const f = this.taskForm;
            await saveTask({
                task: {
                    taskId: f.taskId,
                    planId: f.planId,
                    taskType: f.taskType,
                    nationalTaskId: f.nationalTaskId,
                    description: f.description,
                    dueDate: f.dueDate,
                    status: f.status,
                    offerId: f.offerId,
                    applyToNational: f.applyToNational,
                    level: f.level,
                    parentId: f.parentId,
                    comments: f.comments,
                    relatesToType: f.relatesToType,
                    relatesToId: f.relatesToId,
                    relatesTo: f.relatesTo
                }
            });
            this.taskForm = undefined;
            await this.reloadQuietly();
        }, 'Saved');
    }
    // ---------- close / reopen task ----------
    closeForm;
    reopenTaskId;

    get showCloseForm() {
        return !!this.closeForm;
    }
    // "Received help?" only applies when the task had a Help From value
    get showReceivedHelp() {
        return !!this.closeForm && !!this.closeForm.needsHelpFrom;
    }
    get receivedHelpOptions() {
        return [
            { label: 'Yes', value: 'Yes' },
            { label: 'Partial', value: 'Partial' },
            { label: 'No', value: 'No' }
        ];
    }
    get assessmentOptions() {
        return [
            { label: '--None--', value: '' },
            { label: 'Low', value: 'Low' },
            { label: 'Medium', value: 'Medium' },
            { label: 'High', value: 'High' }
        ];
    }
    get closeFormTitle() {
        return 'Close task · ' + (this.closeForm ? this.closeForm.name : '');
    }
    get showReopen() {
        return !!this.reopenTaskId;
    }
    handleCloseTask(event) {
        const t = this.tasks.find((x) => x.taskId === event.target.dataset.id);
        if (t) {
            this.closeForm = {
                taskId: t.taskId,
                name: t.displayName,
                needsHelpFrom: t.needsHelpFrom,
                receivedHelp: t.receivedHelp || null,
                assessment: t.assessment || null,
                closingComments: t.closingComments || ''
            };
        }
    }
    handleCloseFormChange(event) {
        const value = event.detail && event.detail.value !== undefined ? event.detail.value : event.target.value;
        this.closeForm = { ...this.closeForm, [event.target.dataset.field]: value === '' ? null : value };
    }
    handleCancelClose() {
        this.closeForm = undefined;
    }
    async handleConfirmClose() {
        const f = this.closeForm;
        await this.run(async () => {
            await closeTask({
                taskId: f.taskId,
                receivedHelp: f.needsHelpFrom ? f.receivedHelp : null,
                assessment: f.assessment,
                closingComments: f.closingComments
            });
            this.closeForm = undefined;
            await this.reloadQuietly();
        }, 'Task closed');
    }
    handleReopenTask(event) {
        this.reopenTaskId = event.target.dataset.id;
    }
    handleCancelReopen() {
        this.reopenTaskId = undefined;
    }
    async handleConfirmReopen() {
        const id = this.reopenTaskId;
        await this.run(async () => {
            await reopenTask({ taskId: id });
            this.reopenTaskId = undefined;
            await this.reloadQuietly();
        }, 'Task reopened');
    }
    async handleDeleteTask(event) {
        const id = event.target.dataset.id;
        await this.run(async () => {
            await deleteTask({ taskId: id });
            await this.reloadQuietly();
        }, 'Task deleted');
    }

    // ---------- risks & opportunities ----------
    // Colour of a 1-5 (or 1-25 for the score) value: positive sections are good when high, negative ones bad when high
    valueClass(value, max, polarity) {
        if (value === null || value === undefined || value === '') {
            return 'slds-badge';
        }
        const ratio = value / max;
        const high = polarity === 'Negative' ? 'slds-badge slds-theme_error' : 'slds-badge slds-theme_success';
        if (ratio >= 0.6) {
            return high;
        }
        return ratio >= 0.3 ? 'slds-badge slds-theme_warning' : 'slds-badge';
    }

    decorateROItem(item, section) {
        const has = (v) => v !== null && v !== undefined;
        const probability = has(item.probability) ? item.probability : null;
        const effectivity = has(item.effectivity) ? item.effectivity : null;
        const score = has(item.score) ? item.score : probability !== null && effectivity !== null ? probability * effectivity : null;
        let extras = {};
        try {
            extras = item.fieldValues ? JSON.parse(item.fieldValues) : {};
        } catch {
            extras = {};
        }
        return {
            ...item,
            hasScores: section.showScores,
            hasProbability: probability !== null,
            hasEffectivity: effectivity !== null,
            hasScore: score !== null,
            score,
            probabilityClass: this.valueClass(probability, 5, section.polarity),
            effectivityClass: this.valueClass(effectivity, 5, section.polarity),
            scoreClass: this.valueClass(score, 25, section.polarity),
            hasComments: !!item.comments,
            extraValues: section.fields
                .filter((f) => extras[f.fieldId] !== undefined && extras[f.fieldId] !== null && extras[f.fieldId] !== '')
                .map((f) => ({ key: f.fieldId, label: f.name, value: extras[f.fieldId] }))
        };
    }

    get sectionViews() {
        return this.roSections.map((s) => {
            const items = this.roItems
                .filter((i) => i.sectionId === s.sectionId)
                .map((i) => this.decorateROItem(i, s))
                .sort((a, b) => (b.score || 0) - (a.score || 0));
            return {
                ...s,
                items,
                hasItems: items.length > 0,
                isSwot: SWOT_NAMES.includes((s.name || '').toLowerCase()),
                addLabel: 'New item in ' + s.name
            };
        });
    }
    get swotQuadrants() {
        return this.sectionViews.filter((s) => s.isSwot);
    }
    get otherSections() {
        return this.sectionViews.filter((s) => !s.isSwot);
    }
    get hasSwot() {
        return this.swotQuadrants.length > 0;
    }
    get hasOtherSections() {
        return this.otherSections.length > 0;
    }
    get hasRoSections() {
        return this.roSections.length > 0;
    }
    get showROForm() {
        return !!this.roForm;
    }
    get roFormTitle() {
        return (this.roForm.itemId ? 'Edit item' : 'New item') + ' · ' + this.roForm.sectionName;
    }

    handleNewROItem(event) {
        const section = this.roSections.find((s) => s.sectionId === event.currentTarget.dataset.id);
        if (section) {
            this.openROForm(section, { planId: this.recordId });
        }
    }
    handleEditROItem(event) {
        const item = this.roItems.find((i) => i.itemId === event.currentTarget.dataset.id);
        const section = item && this.roSections.find((s) => s.sectionId === item.sectionId);
        if (section) {
            this.openROForm(section, item);
        }
    }
    openROForm(section, item) {
        let values = {};
        try {
            values = item.fieldValues ? JSON.parse(item.fieldValues) : {};
        } catch {
            values = {};
        }
        this.roForm = {
            itemId: item.itemId,
            planId: item.planId || this.recordId,
            sectionId: section.sectionId,
            sectionName: section.name,
            showScores: section.showScores,
            title: item.title || '',
            probability: item.probability,
            effectivity: item.effectivity,
            comments: item.comments || '',
            values,
            extraFields: section.fields.map((f) => ({
                fieldId: f.fieldId,
                name: f.name,
                isNumber: f.fieldType === 'Number',
                inputType: f.fieldType === 'Number' ? 'number' : 'text',
                value: values[f.fieldId]
            }))
        };
    }
    handleROFormChange(event) {
        const field = event.target.dataset.field;
        let value = event.target.value;
        if (field === 'probability' || field === 'effectivity') {
            value = value === '' ? null : Number(value);
        }
        this.roForm = { ...this.roForm, [field]: value };
    }
    handleROExtraChange(event) {
        const id = event.target.dataset.id;
        const value = event.target.value === '' ? null : event.target.value;
        this.roForm = {
            ...this.roForm,
            values: { ...this.roForm.values, [id]: value },
            extraFields: this.roForm.extraFields.map((f) => (f.fieldId === id ? { ...f, value } : f))
        };
    }
    handleCancelROItem() {
        this.roForm = undefined;
    }
    async handleSaveROItem() {
        const valid = Array.from(this.template.querySelectorAll('.ro-input')).every((i) => i.reportValidity());
        if (!valid) {
            return;
        }
        const f = this.roForm;
        await this.run(async () => {
            await saveROItem({
                item: {
                    itemId: f.itemId,
                    planId: f.planId,
                    sectionId: f.sectionId,
                    sectionName: f.sectionName,
                    title: f.title,
                    probability: f.showScores ? f.probability : null,
                    effectivity: f.showScores ? f.effectivity : null,
                    comments: f.comments,
                    fieldValues: JSON.stringify(f.values)
                }
            });
            this.roForm = undefined;
            await this.reloadRO();
        }, 'Item saved');
    }
    async handleDeleteROItem(event) {
        const id = event.currentTarget.dataset.id;
        // eslint-disable-next-line no-alert
        if (!window.confirm('Remove this item?')) {
            return;
        }
        await this.run(async () => {
            await deleteROItem({ itemId: id });
            await this.reloadRO();
        }, 'Item removed');
    }
    async reloadRO() {
        const data = await getWorkspace({ planId: this.recordId });
        this.roSections = data.roSections || [];
        this.roItems = data.roItems || [];
        this.tasks = data.tasks.map((t) => this.decorateTask(t));
    }

    // ---------- trade terms ----------
    buildTradeRows(saved) {
        const byTerm = {};
        saved.forEach((t) => {
            byTerm[t.term] = t;
        });
        return TRADE_TERMS.map((def) => {
            const s = byTerm[def.term] || {};
            return this.decorateTradeRow({
                term: def.term,
                numeric: def.numeric,
                termId: s.termId,
                currentYear: s.currentYear || '',
                proposedNextYear: s.proposedNextYear || '',
                estImpact: s.estImpact === undefined ? null : s.estImpact,
                comments: s.comments || ''
            });
        });
    }
    decorateTradeRow(r) {
        let change = null;
        if (r.numeric && r.currentYear !== '' && r.proposedNextYear !== '') {
            const diff = Number(r.proposedNextYear) - Number(r.currentYear);
            change = Math.round(diff * 100) / 100;
        }
        const colour = (v) => {
            if (v === null || v === undefined || v === 0) {
                return 'slds-text-color_weak';
            }
            return v > 0 ? 'slds-text-color_success' : 'slds-text-color_error';
        };
        return {
            ...r,
            inputType: r.numeric ? 'number' : 'text',
            changeText: r.numeric ? (change === null ? '' : (change > 0 ? '+' : '') + change) : this.textChange(r),
            changeClass: r.numeric ? colour(change) : 'slds-text-color_weak',
            impactClass: colour(r.estImpact),
            impactText: r.estImpact === null || r.estImpact === undefined ? '–' : (r.estImpact > 0 ? '+' : '') + r.estImpact
        };
    }
    // Text terms: "Changed" when the values differ, "—" when equal or both empty
    textChange(r) {
        const cur = (r.currentYear || '').trim();
        const prop = (r.proposedNextYear || '').trim();
        return cur !== prop ? 'Changed' : '—';
    }
    // Total of Est. impact, recalculated on every edit and after each save
    get tradeTotal() {
        const total = this.tradeRows.reduce((sum, r) => sum + (Number(r.estImpact) || 0), 0);
        return Math.round(total * 100) / 100;
    }
    get tradeTotalText() {
        const t = this.tradeTotal;
        return (t > 0 ? '+' : '') + t;
    }
    get tradeTotalClass() {
        const t = this.tradeTotal;
        if (t === 0) {
            return 'slds-text-color_weak';
        }
        return t > 0 ? 'slds-text-color_success' : 'slds-text-color_error';
    }
    handleTradeChange(event) {
        const { term, field } = event.target.dataset;
        let value = event.target.value;
        if (field === 'estImpact') {
            value = value === '' ? null : Number(value);
        }
        this.tradeRows = this.tradeRows.map((r) => (r.term === term ? this.decorateTradeRow({ ...r, [field]: value }) : r));
    }
    async handleSaveTradeTerms() {
        const valid = Array.from(this.template.querySelectorAll('.trade-input')).every((i) => i.reportValidity());
        if (!valid) {
            return;
        }
        await this.run(async () => {
            await saveTradeTerms({
                planId: this.recordId,
                terms: this.tradeRows.map((r) => ({
                    term: r.term,
                    currentYear: r.currentYear,
                    proposedNextYear: r.proposedNextYear,
                    estImpact: r.estImpact,
                    comments: r.comments
                }))
            });
        }, 'Trade terms saved');
    }

    // ---------- relates to (task form) ----------
    get relatesToItemOptions() {
        const none = [{ label: '--None--', value: '' }];
        const type = this.taskForm && this.taskForm.relatesToType;
        if (type === 'Competitor') {
            return none.concat(this.offers.map((o) => ({ label: o.competitorName, value: o.offerId })));
        }
        if (type === 'RO item') {
            return none.concat(this.roItems.map((i) => ({ label: (i.sectionName ? i.sectionName + ': ' : '') + i.title, value: i.itemId })));
        }
        return none;
    }
    get hasRelatesToType() {
        return !!this.taskForm && !!this.taskForm.relatesToType;
    }
    handleRelatesToTypeChange(event) {
        this.taskForm = { ...this.taskForm, relatesToType: event.target.value || null, relatesToId: null, relatesTo: null };
    }
    handleRelatesToItemChange(event) {
        const opt = this.relatesToItemOptions.find((o) => o.value === event.target.value);
        this.taskForm = {
            ...this.taskForm,
            relatesToId: event.target.value || null,
            relatesTo: event.target.value && opt ? opt.label : null
        };
    }

    // ---------- sales trends ----------
    async loadTrend() {
        this.trendError = undefined;
        try {
            this.trend = await getSalesTrend({ planId: this.recordId });
        } catch (e) {
            this.trendError = this.messageOf(e);
        }
    }
    handleTrendViewChange(event) {
        this.trendView = event.detail.value;
    }
    get trendViewOptions() {
        return TREND_VIEW_OPTIONS;
    }
    get hasTrendError() {
        return !!this.trendError;
    }
    get trendYears() {
        return this.trend && this.trend.years ? this.trend.years : [];
    }
    get legend() {
        return this.trendYears.map((y, i) => ({ year: y, swatchStyle: 'background-color:' + YEAR_COLORS[i] }));
    }
    get hasTrendData() {
        return !!this.trend && ((this.trend.monthly && this.trend.monthly.length > 0) || (this.trend.products && this.trend.products.length > 0));
    }
    get chartPeriods() {
        const years = this.trendYears;
        if (!this.trend || !this.trend.monthly) {
            return [];
        }
        const isMonth = this.trendView === 'month';
        const periodCount = isMonth ? 12 : 4;
        const totals = {};
        this.trend.monthly.forEach((m) => {
            const p = isMonth ? m.month : Math.ceil(m.month / 3);
            const key = m.year + '-' + p;
            totals[key] = (totals[key] || 0) + (m.amount || 0);
        });
        let max = 0;
        Object.keys(totals).forEach((k) => {
            max = Math.max(max, Math.abs(totals[k]));
        });
        const periods = [];
        for (let p = 1; p <= periodCount; p++) {
            const bars = years.map((y, i) => {
                const value = totals[y + '-' + p] || 0;
                const pct = max > 0 ? Math.max((Math.abs(value) / max) * 100, value !== 0 ? 1 : 0) : 0;
                return {
                    key: y + '-' + p,
                    title: y + ': ' + this.formatAmount(value),
                    style: 'height:' + pct + '%;background-color:' + YEAR_COLORS[i]
                };
            });
            periods.push({ key: 'p' + p, label: isMonth ? MONTH_LABELS[p - 1] : 'Q' + p, bars });
        }
        return periods;
    }
    get productRows() {
        if (!this.trend || !this.trend.products) {
            return [];
        }
        const years = this.trendYears;
        const byName = {};
        this.trend.products.forEach((p) => {
            byName[p.productName] = byName[p.productName] || {};
            byName[p.productName][p.year] = p.amount;
        });
        const rows = Object.keys(byName).map((name) => {
            const vals = byName[name];
            const current = vals[years[2]] || 0;
            const previous = vals[years[1]] || 0;
            let trendLabel = 'Flat';
            let trendClass = 'slds-badge';
            if (current > previous) {
                trendLabel = 'Up';
                trendClass = 'slds-badge slds-theme_success';
            } else if (current < previous) {
                trendLabel = 'Down';
                trendClass = 'slds-badge slds-theme_error';
            }
            return {
                name,
                total: years.reduce((s, y) => s + (vals[y] || 0), 0),
                cells: years.map((y) => ({ year: y, text: this.formatAmount(vals[y] || 0) })),
                trendLabel,
                trendClass
            };
        });
        rows.sort((a, b) => b.total - a.total);
        return rows;
    }
    get hasProducts() {
        return this.productRows.length > 0;
    }
    formatAmount(value) {
        return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(value || 0);
    }

    // ---------- helpers ----------
    async reloadQuietly() {
        const data = await getWorkspace({ planId: this.recordId });
        this.tasks = data.tasks.map((t) => this.decorateTask(t));
    }

    async run(action, successMessage) {
        if (this.isPreview) {
            this.dispatchEvent(
                new ShowToastEvent({ title: 'Preview', message: 'Sample data is read-only. Exit the preview to save changes.', variant: 'info' })
            );
            return;
        }
        this.isLoading = true;
        try {
            await action();
            this.dispatchEvent(new ShowToastEvent({ title: 'Success', message: successMessage, variant: 'success' }));
        } catch (e) {
            this.dispatchEvent(new ShowToastEvent({ title: 'Error', message: this.messageOf(e), variant: 'error', mode: 'sticky' }));
        } finally {
            this.isLoading = false;
        }
    }

    messageOf(e) {
        return (e && e.body && e.body.message) || (e && e.message) || 'Unexpected error';
    }
}
