public with sharing class NationalTaskAdminController {

    public class NationalTaskRow {
        @AuraEnabled public String id { get; set; }
        @AuraEnabled public String name { get; set; }
        @AuraEnabled public String details { get; set; }
        @AuraEnabled public Boolean active { get; set; }
        @AuraEnabled public String sourceTaskName { get; set; }
        @AuraEnabled public String sourceOwner { get; set; }
        @AuraEnabled public Integer usageCount { get; set; }
    }

    public class PendingPromotionRow {
        @AuraEnabled public String id { get; set; }
        @AuraEnabled public String description { get; set; }
        @AuraEnabled public String requestedBy { get; set; }
        @AuraEnabled public String planName { get; set; }
        @AuraEnabled public String usageCompany { get; set; }
    }

    public class NationalTaskInput {
        @AuraEnabled public String id { get; set; }
        @AuraEnabled public String details { get; set; }
        @AuraEnabled public Boolean active { get; set; }
    }

    public class AdminData {
        @AuraEnabled public List<NationalTaskRow> tasks { get; set; }
        @AuraEnabled public List<PendingPromotionRow> pending { get; set; }
        @AuraEnabled public Integer activeCount { get; set; }
        @AuraEnabled public Integer pendingCount { get; set; }
        @AuraEnabled public Integer usedInPlansCount { get; set; }
    }

    /** Loads the task list, pending promotions and KPI counts in one call. */
    @AuraEnabled(cacheable=false)
    public static AdminData getAdminData(String search, String activeFilter) {
        try {
            AdminData data = new AdminData();
            data.tasks = getNationalTasks(search, activeFilter);
            data.pending = getPendingPromotions();
            data.pendingCount = data.pending.size();
            data.activeCount = 0;
            data.usedInPlansCount = 0;
            for (NationalTaskRow r : data.tasks) {
                if (r.active == true) {
                    data.activeCount++;
                }
                if (r.usageCount > 0) {
                    data.usedInPlansCount++;
                }
            }
            return data;
        } catch (Exception e) {
            throw new AuraHandledException('Could not load national tasks: ' + e.getMessage());
        }
    }

    @AuraEnabled(cacheable=false)
    public static List<NationalTaskRow> getNationalTasks(String search, String activeFilter) {
        try {
            List<National_Task__c> allTasks = [
                SELECT Id, Name, Details__c, Active__c, Source_Task__r.Task_Description__c,
                       Source_Task__r.CreatedBy.Name
                FROM National_Task__c
                ORDER BY CreatedDate DESC
                LIMIT 1000
            ];

            // Search and active filter applied here (SOQL cannot compare two binds)
            String term = String.isBlank(search) ? null : search.trim().toLowerCase();
            List<National_Task__c> tasks = new List<National_Task__c>();
            for (National_Task__c t : allTasks) {
                if (activeFilter == 'Active' && t.Active__c != true) {
                    continue;
                }
                if (activeFilter == 'Inactive' && t.Active__c == true) {
                    continue;
                }
                if (term != null
                    && !t.Name.toLowerCase().contains(term)
                    && !(t.Details__c != null && t.Details__c.toLowerCase().contains(term))) {
                    continue;
                }
                tasks.add(t);
            }

            // Count of plan tasks that use each national task
            Map<Id, Integer> usage = new Map<Id, Integer>();
            for (AggregateResult ar : [
                SELECT National_Task__c nt, COUNT(Id) cnt
                FROM Account_Plan_Task__c
                WHERE National_Task__c IN :tasks
                GROUP BY National_Task__c
            ]) {
                usage.put((Id) ar.get('nt'), (Integer) ar.get('cnt'));
            }

            List<NationalTaskRow> rows = new List<NationalTaskRow>();
            for (National_Task__c t : tasks) {
                NationalTaskRow r = new NationalTaskRow();
                r.id = t.Id;
                r.name = t.Name;
                r.details = t.Details__c;
                r.active = t.Active__c;
                r.sourceTaskName = t.Source_Task__r != null ? t.Source_Task__r.Task_Description__c : null;
                r.sourceOwner = t.Source_Task__r != null && t.Source_Task__r.CreatedBy != null
                    ? t.Source_Task__r.CreatedBy.Name : null;
                r.usageCount = usage.containsKey(t.Id) ? usage.get(t.Id) : 0;
                rows.add(r);
            }
            return rows;
        } catch (Exception e) {
            throw new AuraHandledException('Could not load national tasks: ' + e.getMessage());
        }
    }

    @AuraEnabled(cacheable=false)
    public static List<PendingPromotionRow> getPendingPromotions() {
        try {
            List<PendingPromotionRow> rows = new List<PendingPromotionRow>();
            for (Account_Plan_Task__c t : [
                SELECT Id, Task_Description__c, CreatedBy.Name, Account_Plan__r.Name,
                       Account_Plan__r.Usage_Company__c
                FROM Account_Plan_Task__c
                WHERE Promotion_Status__c = 'Pending Approval'
                ORDER BY CreatedDate DESC
                LIMIT 1000
            ]) {
                PendingPromotionRow r = new PendingPromotionRow();
                r.id = t.Id;
                r.description = t.Task_Description__c;
                r.requestedBy = t.CreatedBy.Name;
                r.planName = t.Account_Plan__r.Name;
                r.usageCompany = t.Account_Plan__r.Usage_Company__c;
                rows.add(r);
            }
            return rows;
        } catch (Exception e) {
            throw new AuraHandledException('Could not load pending promotions: ' + e.getMessage());
        }
    }

    @AuraEnabled(cacheable=false)
    public static void saveNationalTask(NationalTaskInput record) {
        if (record == null) {
            throw new AuraHandledException('No national task data was provided.');
        }
        try {
            National_Task__c t = new National_Task__c(
                Details__c = record.details,
                Active__c = record.active == null ? true : record.active
            );
            if (String.isNotBlank(record.id)) {
                t.Id = record.id;
            }
            upsert t;
        } catch (Exception e) {
            throw new AuraHandledException('Could not save the national task: ' + e.getMessage());
        }
    }

    @AuraEnabled(cacheable=false)
    public static void deleteNationalTask(String taskId) {
        if (String.isBlank(taskId)) {
            throw new AuraHandledException('No national task was selected.');
        }
        try {
            delete [SELECT Id FROM National_Task__c WHERE Id = :taskId];
        } catch (Exception e) {
            throw new AuraHandledException('Could not delete the national task: ' + e.getMessage());
        }
    }
}
