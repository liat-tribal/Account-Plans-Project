import { LightningElement } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import getSections from '@salesforce/apex/ROAdminController.getSections';
import saveSection from '@salesforce/apex/ROAdminController.saveSection';
import saveField from '@salesforce/apex/ROAdminController.saveField';
import deleteField from '@salesforce/apex/ROAdminController.deleteField';

const FIELD_TYPE_OPTIONS = ['Text', 'Number', 'Rating'].map((v) => ({ label: v, value: v }));

export default class RoAdmin extends LightningElement {
    isLoading = true;
    errorMessage;
    sections = [];
    selectedId; // section Id, or 'new'
    draft; // editable copy of the selected section, including its fields
    removedFieldIds = [];
    fieldForm; // field being added / edited inside the draft
    fieldIndex; // index of the field being edited, -1 for a new field
    keyCounter = 0;

    fieldTypeOptions = FIELD_TYPE_OPTIONS;

    connectedCallback() {
        this.load();
    }

    async load(keepSelection = true) {
        this.isLoading = true;
        this.errorMessage = undefined;
        try {
            const data = await getSections();
            this.sections = data;
            const current = keepSelection && this.selectedId !== 'new' ? data.find((s) => s.sectionId === this.selectedId) : undefined;
            if (current) {
                this.openDraft(current);
            } else if (this.selectedId !== 'new') {
                this.openDraft(data[0]);
            }
        } catch (e) {
            this.errorMessage = this.messageOf(e);
        } finally {
            this.isLoading = false;
        }
    }

    // ---------- getters ----------
    get hasSections() {
        return this.sections.length > 0;
    }
    get hasError() {
        return !!this.errorMessage;
    }
    get hasDraft() {
        return !!this.draft;
    }
    get showFieldForm() {
        return !!this.fieldForm;
    }
    get hasFields() {
        return !!this.draft && this.draft.fields.length > 0;
    }
    get sectionList() {
        return this.sections.map((s, i) => ({
            ...s,
            marker: s.polarity === 'Negative' ? '−' : '+',
            badgeClass: s.polarity === 'Negative' ? 'slds-badge slds-theme_error' : 'slds-badge slds-theme_success',
            inactive: s.active !== true,
            itemClass: s.sectionId === this.selectedId ? 'section-item section-item_selected' : 'section-item',
            isFirst: i === 0,
            isLast: i === this.sections.length - 1
        }));
    }
    get editTitle() {
        return this.selectedId === 'new' ? 'New section' : 'Edit section: ' + (this.draft ? this.draft.name : '');
    }
    get isPositive() {
        return !!this.draft && this.draft.polarity !== 'Negative';
    }
    get fieldRows() {
        const last = this.draft.fields.length - 1;
        // Saved fields may already hold values, so only unsaved fields can be removed;
        // saved fields are deactivated/activated instead.
        return this.draft.fields.map((f, i) => ({
            ...f,
            index: i,
            isFirst: i === 0,
            isLast: i === last,
            canRemove: !f.fieldId,
            toggleLabel: f.active ? 'Deactivate' : 'Activate'
        }));
    }
    get fieldFormTitle() {
        return this.fieldIndex === -1 ? 'Add field' : 'Edit field';
    }
    get cannotAddField() {
        return !this.draft;
    }

    // ---------- section list ----------
    openDraft(section) {
        this.selectedId = section ? section.sectionId : undefined;
        this.draft = section ? { ...section, fields: section.fields.map((f) => this.withKey(f)) } : undefined;
        this.removedFieldIds = [];
        this.fieldForm = undefined;
    }
    withKey(f) {
        this.keyCounter += 1;
        return { ...f, key: f.fieldId || 'n' + this.keyCounter };
    }
    handleSelectSection(event) {
        const s = this.sections.find((x) => x.sectionId === event.currentTarget.dataset.id);
        if (s) {
            this.openDraft(s);
        }
    }
    handleNewSection() {
        this.selectedId = 'new';
        this.removedFieldIds = [];
        this.fieldForm = undefined;
        this.draft = {
            name: '',
            polarity: 'Positive',
            displayOrder: this.sections.length + 1,
            active: true,
            showProbabilityEffectivity: false,
            comments: '',
            fields: []
        };
    }
    handleMoveSection(event) {
        const idx = this.sections.findIndex((x) => x.sectionId === event.currentTarget.dataset.id);
        const target = idx + Number(event.currentTarget.dataset.dir);
        if (idx < 0 || target < 0 || target >= this.sections.length) {
            return;
        }
        const list = [...this.sections];
        [list[idx], list[target]] = [list[target], list[idx]];
        // Renumber the whole list so the order is always explicit.
        const changed = list.map((s, i) => ({ ...s, displayOrder: i + 1 }));
        this.run(
            () => Promise.all(changed.map((s) => {
                const { fields, ...payload } = s; // eslint-disable-line no-unused-vars
                return saveSection({ section: payload });
            })),
            'Order saved',
            () => {}
        );
    }

    // ---------- section form ----------
    handleDraftInput(event) {
        const f = event.target.dataset.field;
        const v = event.target.type === 'toggle' || event.target.type === 'checkbox' ? event.target.checked : event.target.value;
        this.draft = { ...this.draft, [f]: v };
    }
    handlePolarityToggle(event) {
        this.draft = { ...this.draft, polarity: event.target.checked ? 'Positive' : 'Negative' };
    }
    handleCancel() {
        if (this.selectedId === 'new') {
            this.openDraft(this.sections[0]);
        } else {
            this.openDraft(this.sections.find((s) => s.sectionId === this.selectedId));
        }
        this.errorMessage = undefined;
    }
    async handleSave() {
        if (!this.draft.name) {
            this.errorMessage = 'Section name is required.';
            return;
        }
        const { fields, ...payload } = this.draft; // eslint-disable-line no-unused-vars
        const savedId = { value: this.draft.sectionId };
        await this.run(
            async () => {
                savedId.value = await saveSection({ section: payload });
                for (const id of this.removedFieldIds) {
                    await deleteField({ fieldId: id });
                }
                for (let i = 0; i < this.draft.fields.length; i++) {
                    const { key, ...info } = this.draft.fields[i]; // eslint-disable-line no-unused-vars
                    await saveField({ sectionId: savedId.value, fieldInfo: { ...info, displayOrder: i + 1 } });
                }
            },
            'Section saved',
            () => {}
        );
        if (!this.errorMessage) {
            this.selectedId = savedId.value;
            await this.load();
        }
    }

    // ---------- fields (staged in the draft until Save) ----------
    handleNewField() {
        this.fieldIndex = -1;
        this.fieldForm = { name: '', fieldType: 'Text', active: true, comments: '' };
    }
    handleEditField(event) {
        this.fieldIndex = Number(event.currentTarget.dataset.index);
        this.fieldForm = { ...this.draft.fields[this.fieldIndex] };
    }
    handleFieldInput(event) {
        const f = event.target.dataset.field;
        const v = event.target.type === 'toggle' || event.target.type === 'checkbox' ? event.target.checked : event.target.value;
        this.fieldForm = { ...this.fieldForm, [f]: v };
    }
    handleCancelField() {
        this.fieldForm = undefined;
    }
    handleApplyField() {
        if (!this.fieldForm.name) {
            this.errorMessage = 'Field label is required.';
            return;
        }
        this.errorMessage = undefined;
        const fields = [...this.draft.fields];
        if (this.fieldIndex === -1) {
            fields.push(this.withKey(this.fieldForm));
        } else {
            fields[this.fieldIndex] = this.fieldForm;
        }
        this.draft = { ...this.draft, fields };
        this.fieldForm = undefined;
    }
    handleToggleField(event) {
        const idx = Number(event.currentTarget.dataset.index);
        const fields = this.draft.fields.map((f, i) => (i === idx ? { ...f, active: !f.active } : f));
        this.draft = { ...this.draft, fields };
    }
    handleRemoveField(event) {
        const idx = Number(event.currentTarget.dataset.index);
        const removed = this.draft.fields[idx];
        if (removed.fieldId) {
            this.removedFieldIds = [...this.removedFieldIds, removed.fieldId];
        }
        this.draft = { ...this.draft, fields: this.draft.fields.filter((f, i) => i !== idx) };
    }
    handleMoveField(event) {
        const idx = Number(event.currentTarget.dataset.index);
        const target = idx + Number(event.currentTarget.dataset.dir);
        const fields = [...this.draft.fields];
        if (target < 0 || target >= fields.length) {
            return;
        }
        [fields[idx], fields[target]] = [fields[target], fields[idx]];
        this.draft = { ...this.draft, fields };
    }

    // ---------- helpers ----------
    async run(action, successMessage, onSuccess) {
        this.isLoading = true;
        this.errorMessage = undefined;
        try {
            await action();
            onSuccess();
            this.dispatchEvent(new ShowToastEvent({ title: successMessage, variant: 'success' }));
            await this.load();
        } catch (e) {
            this.errorMessage = this.messageOf(e);
            this.isLoading = false;
        }
    }
    messageOf(e) {
        return (e && e.body && e.body.message) || (e && e.message) || 'Unexpected error';
    }
}
