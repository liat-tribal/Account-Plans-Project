import { LightningElement } from 'lwc';
import getAdminData from '@salesforce/apex/NationalTaskAdminController.getAdminData';
import saveNationalTask from '@salesforce/apex/NationalTaskAdminController.saveNationalTask';
import deleteNationalTask from '@salesforce/apex/NationalTaskAdminController.deleteNationalTask';

export default class NationalTaskAdmin extends LightningElement {
    tasks = [];
    pending = [];
    activeCount = 0;
    pendingCount = 0;
    usedInPlansCount = 0;
    search = '';
    activeFilter = 'All';
    isLoading = false;
    error;

    // edit modal state
    showModal = false;
    editId;
    editDetails = '';
    editActive = true;

    filterOptions = [
        { label: 'All', value: 'All' },
        { label: 'Active', value: 'Active' },
        { label: 'Inactive', value: 'Inactive' }
    ];

    connectedCallback() {
        this.load();
    }

    get hasTasks() {
        return this.tasks.length > 0;
    }

    get hasPending() {
        return this.pending.length > 0;
    }

    get modalTitle() {
        return this.editId ? 'Edit National Task' : 'New National Task';
    }

    async load() {
        this.isLoading = true;
        this.error = undefined;
        try {
            const data = await getAdminData({ search: this.search, activeFilter: this.activeFilter });
            // Tasks used in plans can only be deactivated; unused ones can be deleted.
            this.tasks = data.tasks.map((t) => ({
                ...t,
                isUsed: t.usageCount > 0,
                toggleLabel: t.active ? 'Deactivate' : 'Activate'
            }));
            this.pending = data.pending;
            this.activeCount = data.activeCount;
            this.pendingCount = data.pendingCount;
            this.usedInPlansCount = data.usedInPlansCount;
        } catch (e) {
            this.error = this.message(e);
        } finally {
            this.isLoading = false;
        }
    }

    message(e) {
        return (e && e.body && e.body.message) || (e && e.message) || 'Unexpected error';
    }

    handleSearch(event) {
        this.search = event.target.value;
        if (event.type === 'change' || event.keyCode === 13) {
            this.load();
        }
    }

    handleFilter(event) {
        this.activeFilter = event.detail.value;
        this.load();
    }

    handleNew() {
        this.editId = undefined;
        this.editDetails = '';
        this.editActive = true;
        this.showModal = true;
    }

    handleEdit(event) {
        const row = this.tasks.find((t) => t.id === event.currentTarget.dataset.id);
        if (row) {
            this.editId = row.id;
            this.editDetails = row.details || '';
            this.editActive = row.active;
            this.showModal = true;
        }
    }

    handleDetailsChange(event) {
        this.editDetails = event.target.value;
    }

    handleActiveChange(event) {
        this.editActive = event.target.checked;
    }

    handleCancel() {
        this.showModal = false;
    }

    async handleSave() {
        try {
            await saveNationalTask({
                record: { id: this.editId, details: this.editDetails, active: this.editActive }
            });
            this.showModal = false;
            await this.load();
        } catch (e) {
            this.error = this.message(e);
        }
    }

    async handleToggleActive(event) {
        const row = this.tasks.find((t) => t.id === event.currentTarget.dataset.id);
        if (!row) {
            return;
        }
        try {
            await saveNationalTask({
                record: { id: row.id, details: row.details, active: !row.active }
            });
            await this.load();
        } catch (e) {
            this.error = this.message(e);
        }
    }

    async handleDelete(event) {
        const id = event.currentTarget.dataset.id;
        // eslint-disable-next-line no-alert
        if (!window.confirm('Delete this national task?')) {
            return;
        }
        try {
            await deleteNationalTask({ taskId: id });
            await this.load();
        } catch (e) {
            this.error = this.message(e);
        }
    }
}
