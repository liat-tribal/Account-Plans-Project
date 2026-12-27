import { LightningElement } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import getDefinitions from '@salesforce/apex/PlanFieldAdminController.getDefinitions';
import saveDefinition from '@salesforce/apex/PlanFieldAdminController.saveDefinition';

const AREAS = ['Growth Competitor', 'Growth Segment', 'Close Task', 'Close Mission'];
const TYPES = ['Text', 'Number', 'Picklist', 'Instruction'];
const toOptions = (list) => list.map((v) => ({ label: v, value: v }));

export default class PlanFieldAdmin extends LightningElement {
    isLoading = true;
    errorMessage;
    definitions = [];
    form;

    areaOptions = toOptions(AREAS);
    typeOptions = toOptions(TYPES);

    connectedCallback() {
        this.load();
    }

    async load() {
        this.isLoading = true;
        this.errorMessage = undefined;
        try {
            this.definitions = await getDefinitions();
        } catch (e) {
            this.errorMessage = this.messageOf(e);
        } finally {
            this.isLoading = false;
        }
    }

    get groups() {
        return AREAS.map((area) => {
            // Built-in fields and fields holding values are never removed, only (de)activated.
            const rows = this.definitions
                .filter((d) => d.area === area)
                .map((d) => ({ ...d, toggleLabel: d.active ? 'Deactivate' : 'Activate' }));
            return { area, rows, hasRows: rows.length > 0 };
        });
    }
    get hasError() {
        return !!this.errorMessage;
    }
    get showForm() {
        return !!this.form;
    }
    get formTitle() {
        return this.form && this.form.definitionId ? 'Edit field' : 'New field';
    }
    get optionsLabel() {
        return this.form && this.form.fieldType === 'Instruction' ? 'Instruction text' : 'Picklist options (one per line)';
    }
    get showOptions() {
        return !!this.form && (this.form.fieldType === 'Picklist' || this.form.fieldType === 'Instruction');
    }

    handleNew() {
        this.form = { name: '', area: 'Growth Competitor', fieldType: 'Text', options: '', displayOrder: null, active: true };
    }
    handleEdit(event) {
        const d = this.definitions.find((x) => x.definitionId === event.currentTarget.dataset.id);
        this.form = { ...d };
    }
    async handleToggleActive(event) {
        const d = this.definitions.find((x) => x.definitionId === event.currentTarget.dataset.id);
        if (!d) {
            return;
        }
        this.isLoading = true;
        this.errorMessage = undefined;
        try {
            await saveDefinition({ definition: { ...d, active: !d.active } });
            await this.load();
        } catch (e) {
            this.errorMessage = this.messageOf(e);
            this.isLoading = false;
        }
    }
    handleInput(event) {
        const f = event.target.dataset.field;
        const v = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
        this.form = { ...this.form, [f]: f === 'displayOrder' ? (v === '' || v === null ? null : Number(v)) : v };
    }
    handleCancel() {
        this.form = undefined;
    }
    async handleSave() {
        if (!this.form.name) {
            this.errorMessage = 'Field label is required.';
            return;
        }
        this.isLoading = true;
        this.errorMessage = undefined;
        try {
            await saveDefinition({ definition: this.form });
            this.form = undefined;
            this.dispatchEvent(new ShowToastEvent({ title: 'Field saved', variant: 'success' }));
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
