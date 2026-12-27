/**
 * LWC controller for the Accounts Plan screen (who is who, analysis, work plan).
 * All methods are called imperatively (cacheable=false).
 */
public with sharing class AccountPlanController {

    /** Plan header and analysis figures. */
    public class PlanInfo {
        @AuraEnabled public Id planId { get; set; }
        @AuraEnabled public Id accountId { get; set; }
        @AuraEnabled public String accountName { get; set; }
        @AuraEnabled public String year { get; set; }
        @AuraEnabled public String usageCompany { get; set; }
        @AuraEnabled public Decimal distributorPotential { get; set; }
        @AuraEnabled public Decimal estimatedSales { get; set; }
        @AuraEnabled public Decimal lastYearSales { get; set; }
        @AuraEnabled public Decimal shareOfWallet { get; set; }
        @AuraEnabled public Decimal growthPercent { get; set; }
        @AuraEnabled public Decimal targetSales { get; set; }
    }

    /** Last year's figures for the same distributor. */
    public class LastYearInfo {
        @AuraEnabled public String year { get; set; }
        @AuraEnabled public Decimal estimatedSales { get; set; }
        @AuraEnabled public Decimal lastYearSales { get; set; }
        @AuraEnabled public Decimal shareOfWallet { get; set; }
        @AuraEnabled public Decimal distributorPotential { get; set; }
    }

    /** Contact with its relationship rating (who is who). */
    public class ContactRating {
        @AuraEnabled public Id contactId { get; set; }
        @AuraEnabled public String name { get; set; }
        @AuraEnabled public String title { get; set; }
        @AuraEnabled public String email { get; set; }
        @AuraEnabled public String phone { get; set; }
        @AuraEnabled public Decimal rating { get; set; }
        @AuraEnabled public String comments { get; set; }
        @AuraEnabled public Decimal influence { get; set; }
        @AuraEnabled public Id planId { get; set; }
    }

    /** Competitor share row. */
    public class OfferInfo {
        @AuraEnabled public Id offerId { get; set; }
        @AuraEnabled public String competitorName { get; set; }
        @AuraEnabled public String year { get; set; }
        @AuraEnabled public Decimal shareOfWallet { get; set; }
        @AuraEnabled public Decimal plannedShareGain { get; set; }
    }

    /** Work plan task, used both to display and to save. */
    public class TaskInfo {
        @AuraEnabled public Id taskId { get; set; }
        @AuraEnabled public Id planId { get; set; }
        @AuraEnabled public String taskName { get; set; }
        @AuraEnabled public String taskType { get; set; }
        @AuraEnabled public Id nationalTaskId { get; set; }
        @AuraEnabled public String nationalTaskName { get; set; }
        @AuraEnabled public String description { get; set; }
        @AuraEnabled public Date dueDate { get; set; }
        @AuraEnabled public String status { get; set; }
        @AuraEnabled public Id offerId { get; set; }
        @AuraEnabled public Boolean applyToNational { get; set; }
        @AuraEnabled public String promotionStatus { get; set; }
        @AuraEnabled public String comments { get; set; }
        @AuraEnabled public Id parentId { get; set; }
        @AuraEnabled public String parentName { get; set; }
        @AuraEnabled public String level { get; set; }
        @AuraEnabled public String priorityName { get; set; }
        @AuraEnabled public String relatesToType { get; set; }
        @AuraEnabled public String relatesTo { get; set; }
        @AuraEnabled public String relatesToId { get; set; }
        @AuraEnabled public String needsHelpFrom { get; set; }
        @AuraEnabled public String receivedHelp { get; set; }
        @AuraEnabled public String assessment { get; set; }
        @AuraEnabled public String closingComments { get; set; }
        @AuraEnabled public List<StepInfo> steps { get; set; }
    }

    /** Step (Task_Mission__c) of a task, shown under it in the action plan hierarchy. */
    public class StepInfo {
        @AuraEnabled public Id stepId { get; set; }
        @AuraEnabled public String stepName { get; set; }
        @AuraEnabled public Date dueDate { get; set; }
        @AuraEnabled public String status { get; set; }
    }

    /** Active national task choice. */
    public class NationalTaskInfo {
        @AuraEnabled public Id nationalTaskId { get; set; }
        @AuraEnabled public String name { get; set; }
        @AuraEnabled public String details { get; set; }
    }

    /** Admin-defined extra field of an R&O section. */
    public class ROFieldDef {
        @AuraEnabled public Id fieldId { get; set; }
        @AuraEnabled public String name { get; set; }
        @AuraEnabled public String fieldType { get; set; }
    }

    /** Active R&O section (SWOT quadrant or other section) with its active fields. */
    public class ROSectionDef {
        @AuraEnabled public Id sectionId { get; set; }
        @AuraEnabled public String name { get; set; }
        @AuraEnabled public String polarity { get; set; }
        @AuraEnabled public Boolean showScores { get; set; }
        @AuraEnabled public List<ROFieldDef> fields { get; set; }
    }

    /** R&O item of a plan, used both to display and to save. */
    public class ROItemInfo {
        @AuraEnabled public Id itemId { get; set; }
        @AuraEnabled public Id planId { get; set; }
        @AuraEnabled public String sectionId { get; set; }
        @AuraEnabled public String sectionName { get; set; }
        @AuraEnabled public String title { get; set; }
        @AuraEnabled public Decimal probability { get; set; }
        @AuraEnabled public Decimal effectivity { get; set; }
        @AuraEnabled public Decimal score { get; set; }
        @AuraEnabled public String comments { get; set; }
        /** JSON object of admin-defined field values keyed by field Id. */
        @AuraEnabled public String fieldValues { get; set; }
    }

    /** Trade term row of a plan, used both to display and to save. */
    public class TradeTermInfo {
        @AuraEnabled public Id termId { get; set; }
        @AuraEnabled public String term { get; set; }
        @AuraEnabled public String currentYear { get; set; }
        @AuraEnabled public String proposedNextYear { get; set; }
        @AuraEnabled public Decimal estImpact { get; set; }
        @AuraEnabled public String comments { get; set; }
    }

    /** Everything the workspace needs in one call. */
    public class WorkspaceData {
        @AuraEnabled public List<ROSectionDef> roSections { get; set; }
        @AuraEnabled public List<ROItemInfo> roItems { get; set; }
        @AuraEnabled public List<TradeTermInfo> tradeTerms { get; set; }
        @AuraEnabled public PlanInfo plan { get; set; }
        @AuraEnabled public LastYearInfo lastYear { get; set; }
        @AuraEnabled public List<ContactRating> contacts { get; set; }
        @AuraEnabled public List<OfferInfo> offers { get; set; }
        @AuraEnabled public List<TaskInfo> tasks { get; set; }
        @AuraEnabled public List<NationalTaskInfo> nationalTasks { get; set; }
    }

    /**
     * Loads the plan, its distributor's contacts, competitor shares for the plan year,
     * last year's figures and the work plan.
     */
    @AuraEnabled(cacheable=false)
    public static WorkspaceData getWorkspace(Id planId) {
        try {
            List<Account_Plan__c> plans = [
                SELECT Id, Account__c, Account__r.Name, Year__c, Usage_Company__c,
                       Distributor_Potential__c, Estimated_Sales_for_the_Year__c,
                       Last_Year_Sales__c, Share_of_Wallet__c, Growth_Percent__c, Target_Sales__c
                FROM Account_Plan__c WHERE Id = :planId LIMIT 1
            ];
            if (plans.isEmpty()) {
                throw new AuraHandledException('Account plan not found.');
            }
            Account_Plan__c p = plans[0];

            WorkspaceData data = new WorkspaceData();
            data.plan = new PlanInfo();
            data.plan.planId = p.Id;
            data.plan.accountId = p.Account__c;
            data.plan.accountName = p.Account__r.Name;
            data.plan.year = p.Year__c;
            data.plan.usageCompany = p.Usage_Company__c;
            data.plan.distributorPotential = p.Distributor_Potential__c;
            data.plan.estimatedSales = p.Estimated_Sales_for_the_Year__c;
            data.plan.lastYearSales = p.Last_Year_Sales__c;
            data.plan.shareOfWallet = p.Share_of_Wallet__c;
            data.plan.growthPercent = p.Growth_Percent__c;
            data.plan.targetSales = p.Target_Sales__c;

            data.lastYear = loadLastYear(p);

            Map<Id, Decimal> influenceByContact = new Map<Id, Decimal>();
            for (Account_Plan_Contact_Influence__c ci : [
                SELECT Contact__c, Influence_on_Customers__c
                FROM Account_Plan_Contact_Influence__c WHERE Account_Plan__c = :planId LIMIT 2000
            ]) {
                influenceByContact.put(ci.Contact__c, ci.Influence_on_Customers__c);
            }
            data.contacts = new List<ContactRating>();
            for (Contact c : [
                SELECT Id, Name, Title, Email, Phone, Relationship_Rating__c, Rating_Comments__c
                FROM Contact WHERE AccountId = :p.Account__c ORDER BY Name LIMIT 200
            ]) {
                ContactRating cr = new ContactRating();
                cr.contactId = c.Id;
                cr.name = c.Name;
                cr.title = c.Title;
                cr.email = c.Email;
                cr.phone = c.Phone;
                cr.rating = c.Relationship_Rating__c;
                cr.comments = c.Rating_Comments__c;
                cr.influence = influenceByContact.get(c.Id);
                data.contacts.add(cr);
            }

            // The distributor is the plan's Account.
            data.offers = new List<OfferInfo>();
            for (Competing_Offer__c o : [
                SELECT Id, Competitor__r.Name, Year__c, Share_of_Wallet__c, Planned_Share_Gain__c
                FROM Competing_Offer__c
                WHERE Distributor__c = :p.Account__c AND Year__c = :p.Year__c
                ORDER BY Competitor__r.Name LIMIT 200
            ]) {
                OfferInfo oi = new OfferInfo();
                oi.offerId = o.Id;
                oi.competitorName = o.Competitor__r.Name;
                oi.year = o.Year__c;
                oi.shareOfWallet = o.Share_of_Wallet__c;
                oi.plannedShareGain = o.Planned_Share_Gain__c;
                data.offers.add(oi);
            }

            data.tasks = new List<TaskInfo>();
            Map<Id, TaskInfo> tasksById = new Map<Id, TaskInfo>();
            for (Account_Plan_Task__c t : [
                SELECT Id, Name, Account_Plan__c, Task_Type__c, National_Task__c, National_Task__r.Name,
                       Task_Description__c, Due_Date__c, Status__c, Competing_Offer__c,
                       Apply_to_National__c, Promotion_Status__c, Parent__c, Level__c,
                       Parent__r.Name, Parent__r.Task_Description__c, Parent__r.National_Task__r.Name,
                       Priority__r.Name, Relates_To_Type__c, Relates_To__c, Relates_To_Id__c, Comments__c,
                       Needs_Help_From__c, Received_Help__c, Assessment__c, Closing_Comments__c
                FROM Account_Plan_Task__c WHERE Account_Plan__c = :planId
                ORDER BY Due_Date__c NULLS LAST, CreatedDate LIMIT 500
            ]) {
                TaskInfo ti = new TaskInfo();
                ti.taskId = t.Id;
                ti.planId = t.Account_Plan__c;
                ti.taskName = t.Name;
                ti.taskType = t.Task_Type__c;
                ti.nationalTaskId = t.National_Task__c;
                ti.nationalTaskName = t.National_Task__r.Name;
                ti.description = t.Task_Description__c;
                ti.dueDate = t.Due_Date__c;
                ti.status = t.Status__c;
                ti.offerId = t.Competing_Offer__c;
                ti.applyToNational = t.Apply_to_National__c;
                ti.promotionStatus = t.Promotion_Status__c;
                ti.parentId = t.Parent__c;
                ti.level = t.Level__c;
                ti.priorityName = t.Priority__r.Name;
                ti.relatesToType = t.Relates_To_Type__c;
                ti.relatesTo = t.Relates_To__c;
                ti.relatesToId = t.Relates_To_Id__c;
                ti.comments = t.Comments__c;
                ti.needsHelpFrom = t.Needs_Help_From__c;
                ti.receivedHelp = t.Received_Help__c;
                ti.assessment = t.Assessment__c;
                ti.closingComments = t.Closing_Comments__c;
                ti.steps = new List<StepInfo>();
                tasksById.put(t.Id, ti);
                if (t.Parent__c != null) {
                    // Mission name: its description, else its national task name, else its record name
                    ti.parentName = String.isNotBlank(t.Parent__r.Task_Description__c)
                        ? t.Parent__r.Task_Description__c
                        : (t.Parent__r.National_Task__r != null ? t.Parent__r.National_Task__r.Name : t.Parent__r.Name);
                }
                data.tasks.add(ti);
            }

            for (Task_Mission__c m : [
                SELECT Id, Name, Due_Date__c, Status__c, Account_Plan_Task__c
                FROM Task_Mission__c WHERE Account_Plan_Task__r.Account_Plan__c = :planId
                ORDER BY Due_Date__c NULLS LAST, CreatedDate LIMIT 1000
            ]) {
                TaskInfo owner = tasksById.get(m.Account_Plan_Task__c);
                if (owner != null) {
                    StepInfo si = new StepInfo();
                    si.stepId = m.Id;
                    si.stepName = m.Name;
                    si.dueDate = m.Due_Date__c;
                    si.status = m.Status__c;
                    owner.steps.add(si);
                }
            }

            data.nationalTasks = new List<NationalTaskInfo>();
            for (National_Task__c n : [
                SELECT Id, Name, Details__c FROM National_Task__c
                WHERE Active__c = true ORDER BY Name LIMIT 500
            ]) {
                NationalTaskInfo ni = new NationalTaskInfo();
                ni.nationalTaskId = n.Id;
                ni.name = n.Name;
                ni.details = n.Details__c;
                data.nationalTasks.add(ni);
            }
            data.roSections = loadROSections(p.Usage_Company__c);
            data.roItems = loadROItems(planId);
            data.tradeTerms = loadTradeTerms(planId);
            return data;
        } catch (AuraHandledException e) {
            throw e;
        } catch (Exception e) {
            throw new AuraHandledException('Unable to load the account plan: ' + e.getMessage());
        }
    }

    /** Saves relationship ratings and comments on contacts. */
    @AuraEnabled(cacheable=false)
    public static void saveContactRatings(List<ContactRating> ratings) {
        try {
            List<Contact> updates = new List<Contact>();
            List<Account_Plan_Contact_Influence__c> influences = new List<Account_Plan_Contact_Influence__c>();
            for (ContactRating r : ratings) {
                if (r.rating != null && (r.rating < 1 || r.rating > 10)) {
                    throw new AuraHandledException('Relationship must be between 1 and 10.');
                }
                if (r.influence != null && (r.influence < 1 || r.influence > 10)) {
                    throw new AuraHandledException('Influence must be between 1 and 10.');
                }
                // Influence is stored per plan, keyed by plan and contact
                if (r.influence != null && r.planId != null) {
                    influences.add(new Account_Plan_Contact_Influence__c(
                        Account_Plan__c = r.planId,
                        Contact__c = r.contactId,
                        Unique_Key__c = r.planId + '-' + r.contactId,
                        Influence_on_Customers__c = r.influence
                    ));
                }
                updates.add(new Contact(
                    Id = r.contactId,
                    Relationship_Rating__c = r.rating,
                    Rating_Comments__c = r.comments
                ));
            }
            if (!updates.isEmpty()) {
                update Security.stripInaccessible(AccessType.UPDATABLE, updates).getRecords();
            }
            if (!influences.isEmpty()) {
                // Match existing rows by key, then update them or insert new ones
                Set<String> keys = new Set<String>();
                for (Account_Plan_Contact_Influence__c i : influences) {
                    keys.add(i.Unique_Key__c);
                }
                Map<String, Id> existing = new Map<String, Id>();
                for (Account_Plan_Contact_Influence__c e : [
                    SELECT Id, Unique_Key__c FROM Account_Plan_Contact_Influence__c WHERE Unique_Key__c IN :keys
                ]) {
                    existing.put(e.Unique_Key__c, e.Id);
                }
                List<Account_Plan_Contact_Influence__c> toInsert = new List<Account_Plan_Contact_Influence__c>();
                List<Account_Plan_Contact_Influence__c> toUpdate = new List<Account_Plan_Contact_Influence__c>();
                for (Account_Plan_Contact_Influence__c i : influences) {
                    if (existing.containsKey(i.Unique_Key__c)) {
                        toUpdate.add(new Account_Plan_Contact_Influence__c(
                            Id = existing.get(i.Unique_Key__c),
                            Influence_on_Customers__c = i.Influence_on_Customers__c
                        ));
                    } else {
                        toInsert.add(i);
                    }
                }
                if (!toUpdate.isEmpty()) {
                    update toUpdate;
                }
                if (!toInsert.isEmpty()) {
                    insert toInsert;
                }
            }
        } catch (AuraHandledException e) {
            throw e;
        } catch (Exception e) {
            throw new AuraHandledException('Unable to save ratings: ' + e.getMessage());
        }
    }

    /** Saves the plan analysis figures and the competitor shares. */
    @AuraEnabled(cacheable=false)
    public static void saveAnalysis(PlanInfo plan, List<OfferInfo> offers) {
        try {
            Account_Plan__c p = new Account_Plan__c(
                Id = plan.planId,
                Distributor_Potential__c = plan.distributorPotential,
                Estimated_Sales_for_the_Year__c = plan.estimatedSales,
                Share_of_Wallet__c = plan.shareOfWallet,
                Growth_Percent__c = plan.growthPercent
            );
            update Security.stripInaccessible(AccessType.UPDATABLE, new List<Account_Plan__c>{ p }).getRecords();

            List<Competing_Offer__c> offerUpdates = new List<Competing_Offer__c>();
            if (offers != null) {
                for (OfferInfo o : offers) {
                    offerUpdates.add(new Competing_Offer__c(
                        Id = o.offerId,
                        Share_of_Wallet__c = o.shareOfWallet,
                        Planned_Share_Gain__c = o.plannedShareGain
                    ));
                }
            }
            if (!offerUpdates.isEmpty()) {
                update Security.stripInaccessible(AccessType.UPDATABLE, offerUpdates).getRecords();
            }
        } catch (Exception e) {
            throw new AuraHandledException('Unable to save the analysis: ' + e.getMessage());
        }
    }

    /**
     * Creates or updates a work plan task. Ticking Apply to national on a personal task
     * starts the country approval flow.
     */
    @AuraEnabled(cacheable=false)
    public static Id saveTask(TaskInfo task) {
        try {
            if (task.taskType == 'National' && task.nationalTaskId == null) {
                throw new AuraHandledException('Select a national task.');
            }
            if (task.taskType != 'National' && String.isBlank(task.description)) {
                throw new AuraHandledException('Enter a task description.');
            }
            Account_Plan_Task__c t = new Account_Plan_Task__c(
                Task_Type__c = task.taskType,
                National_Task__c = task.taskType == 'National' ? task.nationalTaskId : null,
                Task_Description__c = task.description,
                Due_Date__c = task.dueDate,
                Status__c = task.status,
                Competing_Offer__c = task.offerId,
                Comments__c = task.comments,
                Parent__c = task.parentId,
                Relates_To_Type__c = String.isBlank(task.relatesToType) ? null : task.relatesToType,
                Relates_To_Id__c = String.isBlank(task.relatesToType) ? null : task.relatesToId,
                Relates_To__c = String.isBlank(task.relatesToType) ? null : task.relatesTo
            );
            if (String.isNotBlank(task.level)) {
                t.Level__c = task.level;
            }
            if (task.taskType == 'Personal' && task.applyToNational != null) {
                t.Apply_to_National__c = task.applyToNational;
            }
            if (task.taskId == null) {
                t.Account_Plan__c = task.planId;
                insert Security.stripInaccessible(AccessType.CREATABLE, new List<Account_Plan_Task__c>{ t }).getRecords();
            } else {
                t.Id = task.taskId;
                update Security.stripInaccessible(AccessType.UPDATABLE, new List<Account_Plan_Task__c>{ t }).getRecords();
            }
            return t.Id;
        } catch (AuraHandledException e) {
            throw e;
        } catch (Exception e) {
            throw new AuraHandledException('Unable to save the task: ' + e.getMessage());
        }
    }

    /**
     * Closes a task as Done. Received help is only stored when the task has a Help From value.
     */
    @AuraEnabled(cacheable=false)
    public static void closeTask(Id taskId, String receivedHelp, String assessment, String closingComments) {
        try {
            Account_Plan_Task__c t = [
                SELECT Id, Needs_Help_From__c FROM Account_Plan_Task__c WHERE Id = :taskId LIMIT 1
            ];
            t.Status__c = 'Done';
            t.Received_Help__c = (String.isNotBlank(t.Needs_Help_From__c) && String.isNotBlank(receivedHelp))
                ? receivedHelp : null;
            t.Assessment__c = String.isBlank(assessment) ? null : assessment;
            t.Closing_Comments__c = closingComments;
            update Security.stripInaccessible(AccessType.UPDATABLE, new List<Account_Plan_Task__c>{ t }).getRecords();
        } catch (Exception e) {
            throw new AuraHandledException('Unable to close the task: ' + e.getMessage());
        }
    }

    /** Reopens a closed task: status goes back to In Progress and the closing values are kept. */
    @AuraEnabled(cacheable=false)
    public static void reopenTask(Id taskId) {
        try {
            Account_Plan_Task__c t = new Account_Plan_Task__c(Id = taskId, Status__c = 'In Progress');
            update Security.stripInaccessible(AccessType.UPDATABLE, new List<Account_Plan_Task__c>{ t }).getRecords();
        } catch (Exception e) {
            throw new AuraHandledException('Unable to reopen the task: ' + e.getMessage());
        }
    }

    /** Deletes a work plan task. */
    @AuraEnabled(cacheable=false)
    public static void deleteTask(Id taskId) {
        try {
            delete [SELECT Id FROM Account_Plan_Task__c WHERE Id = :taskId];
        } catch (Exception e) {
            throw new AuraHandledException('Unable to delete the task: ' + e.getMessage());
        }
    }

    /** Invoiced value of one month (credit notes already subtracted). */
    public class MonthlySale {
        @AuraEnabled public Integer year { get; set; }
        @AuraEnabled public Integer month { get; set; }
        @AuraEnabled public Decimal amount { get; set; }
    }

    /** Invoiced value of one product in one year (credit notes already subtracted). */
    public class ProductSale {
        @AuraEnabled public String productName { get; set; }
        @AuraEnabled public Integer year { get; set; }
        @AuraEnabled public Decimal amount { get; set; }
    }

    /** Sales trend of the plan year and the two previous years. */
    public class SalesTrend {
        @AuraEnabled public List<Integer> years { get; set; }
        @AuraEnabled public List<MonthlySale> monthly { get; set; }
        @AuraEnabled public List<ProductSale> products { get; set; }
    }

    /** Product with its 3-year total, used to rank the top products. */
    private class ProductTotal implements Comparable {
        String name;
        Decimal total = 0;
        public Integer compareTo(Object other) {
            Decimal o = ((ProductTotal) other).total;
            return total == o ? 0 : (total < o ? 1 : -1);
        }
    }

    /**
     * Returns invoiced value (Total Invoice Value) by month and the top 15 products by year
     * for the plan's account, for the plan year and the two years before it.
     * Credit notes are subtracted whether they are stored as positive or negative amounts.
     */
    @AuraEnabled(cacheable=false)
    public static SalesTrend getSalesTrend(Id planId) {
        try {
            List<Account_Plan__c> plans = [
                SELECT Account__c, Year__c FROM Account_Plan__c WHERE Id = :planId LIMIT 1
            ];
            if (plans.isEmpty()) {
                throw new AuraHandledException('Account plan not found.');
            }
            Id accountId = plans[0].Account__c;
            Integer planYear = (plans[0].Year__c != null && plans[0].Year__c.isNumeric())
                ? Integer.valueOf(plans[0].Year__c) : Date.today().year();
            Date startDate = Date.newInstance(planYear - 2, 1, 1);
            Date endDate = Date.newInstance(planYear, 12, 31);

            SalesTrend trend = new SalesTrend();
            trend.years = new List<Integer>{ planYear - 2, planYear - 1, planYear };

            // Amounts are read in two passes (>= 0 and < 0) because SOQL cannot take ABS inside SUM.
            // A credit note counts as negative either way; other invoices keep their sign.
            Map<String, Decimal> monthTotals = new Map<String, Decimal>();
            for (Boolean positive : new List<Boolean>{ true, false }) {
                String signFilter = positive ? '>= 0' : '< 0';
                String q = 'SELECT CALENDAR_YEAR(Invoice_Date__c) y, CALENDAR_MONTH(Invoice_Date__c) m, '
                    + 'Invoice_Credit_Note_type__c t, SUM(Total_Invoice_Value__c) s '
                    + 'FROM Invoice__c WHERE Account_Name__c = :accountId '
                    + 'AND Invoice_Date__c >= :startDate AND Invoice_Date__c <= :endDate '
                    + 'AND Total_Invoice_Value__c ' + signFilter + ' '
                    + 'GROUP BY CALENDAR_YEAR(Invoice_Date__c), CALENDAR_MONTH(Invoice_Date__c), Invoice_Credit_Note_type__c';
                for (AggregateResult ar : Database.query(String.escapeSingleQuotes(q))) {
                    String key = String.valueOf(ar.get('y')) + '-' + String.valueOf(ar.get('m'));
                    Decimal prior = monthTotals.containsKey(key) ? monthTotals.get(key) : 0;
                    monthTotals.put(key, prior + signedAmount((Decimal) ar.get('s'), (String) ar.get('t'), positive));
                }
            }
            trend.monthly = new List<MonthlySale>();
            for (String key : monthTotals.keySet()) {
                MonthlySale ms = new MonthlySale();
                ms.year = Integer.valueOf(key.substringBefore('-'));
                ms.month = Integer.valueOf(key.substringAfter('-'));
                ms.amount = monthTotals.get(key);
                trend.monthly.add(ms);
            }

            trend.products = loadProductSales(accountId, startDate, endDate);
            return trend;
        } catch (AuraHandledException e) {
            throw e;
        } catch (Exception e) {
            throw new AuraHandledException('Unable to load the sales trend: ' + e.getMessage());
        }
    }

    /** Credit notes are subtracted: positive credit amounts are negated, negative ones are kept. */
    private static Decimal signedAmount(Decimal amount, String noteType, Boolean positive) {
        if (amount == null) {
            return 0;
        }
        Boolean isCredit = noteType != null && noteType.toLowerCase().contains('credit');
        return (positive && isCredit) ? -amount : amount;
    }

    /** Top 15 products (by 3-year value) with their value per year. */
    private static List<ProductSale> loadProductSales(Id accountId, Date startDate, Date endDate) {
        // The line item's link to its invoice is not fixed in the project; find it from the schema.
        String rel;
        for (Schema.SObjectField f : Schema.SObjectType.Invoice_Line_Item__c.fields.getMap().values()) {
            Schema.DescribeFieldResult d = f.getDescribe();
            if (d.getType() == Schema.DisplayType.REFERENCE && d.getReferenceTo().contains(Invoice__c.SObjectType)) {
                rel = d.getRelationshipName();
                break;
            }
        }
        List<ProductSale> result = new List<ProductSale>();
        if (rel == null) {
            return result;
        }

        Map<String, Map<Integer, Decimal>> byProduct = new Map<String, Map<Integer, Decimal>>();
        Map<String, ProductTotal> totals = new Map<String, ProductTotal>();
        for (Boolean positive : new List<Boolean>{ true, false }) {
            String signFilter = positive ? '>= 0' : '< 0';
            String q = 'SELECT Product_Name__c p, CALENDAR_YEAR(' + rel + '.Invoice_Date__c) y, '
                + rel + '.Invoice_Credit_Note_type__c t, SUM(Invoice_Value__c) s '
                + 'FROM Invoice_Line_Item__c WHERE ' + rel + '.Account_Name__c = :accountId '
                + 'AND ' + rel + '.Invoice_Date__c >= :startDate AND ' + rel + '.Invoice_Date__c <= :endDate '
                + 'AND Invoice_Value__c ' + signFilter + ' '
                + 'GROUP BY Product_Name__c, CALENDAR_YEAR(' + rel + '.Invoice_Date__c), ' + rel + '.Invoice_Credit_Note_type__c';
            for (AggregateResult ar : Database.query(String.escapeSingleQuotes(q))) {
                String name = (String) ar.get('p');
                if (name == null) {
                    name = 'Other';
                }
                Integer yr = Integer.valueOf(ar.get('y'));
                Decimal amt = signedAmount((Decimal) ar.get('s'), (String) ar.get('t'), positive);
                if (!byProduct.containsKey(name)) {
                    byProduct.put(name, new Map<Integer, Decimal>());
                    ProductTotal pt = new ProductTotal();
                    pt.name = name;
                    totals.put(name, pt);
                }
                Map<Integer, Decimal> years = byProduct.get(name);
                years.put(yr, (years.containsKey(yr) ? years.get(yr) : 0) + amt);
                totals.get(name).total += amt;
            }
        }

        List<ProductTotal> ranked = totals.values();
        ranked.sort();
        for (Integer i = 0; i < ranked.size() && i < 15; i++) {
            String name = ranked[i].name;
            for (Integer yr : byProduct.get(name).keySet()) {
                ProductSale ps = new ProductSale();
                ps.productName = name;
                ps.year = yr;
                ps.amount = byProduct.get(name).get(yr);
                result.add(ps);
            }
        }
        return result;
    }

    /** Active R&O sections of the plan's country with their active extra fields. */
    private static List<ROSectionDef> loadROSections(String usageCompany) {
        List<ROSectionDef> result = new List<ROSectionDef>();
        Map<Id, ROSectionDef> byId = new Map<Id, ROSectionDef>();
        for (RO_Section__c s : [
            SELECT Id, Name, Polarity__c, Show_Probability_Effectivity__c
            FROM RO_Section__c
            WHERE Active__c = true AND Usage_Company__c = :usageCompany
            ORDER BY Display_Order__c NULLS LAST, Name LIMIT 100
        ]) {
            ROSectionDef d = new ROSectionDef();
            d.sectionId = s.Id;
            d.name = s.Name;
            d.polarity = s.Polarity__c;
            d.showScores = s.Show_Probability_Effectivity__c == true;
            d.fields = new List<ROFieldDef>();
            byId.put(s.Id, d);
            result.add(d);
        }
        for (RO_Field__c f : [
            SELECT Id, Name, Section__c, Field_Type__c
            FROM RO_Field__c
            WHERE Active__c = true AND Section__c IN :byId.keySet()
            ORDER BY Display_Order__c NULLS LAST, Name LIMIT 1000
        ]) {
            ROFieldDef fd = new ROFieldDef();
            fd.fieldId = f.Id;
            fd.name = f.Name;
            fd.fieldType = f.Field_Type__c;
            byId.get(f.Section__c).fields.add(fd);
        }
        return result;
    }

    /** All R&O items of the plan (items of deactivated sections are kept but hidden by the screen). */
    private static List<ROItemInfo> loadROItems(Id planId) {
        List<ROItemInfo> result = new List<ROItemInfo>();
        for (Account_Plan_RO_Item__c i : [
            SELECT Id, Account_Plan__c, Section__c, Custom_Section_Name__c, Title__c, Probability__c,
                   Effectivity__c, Score__c, Comments__c, Field_Values__c
            FROM Account_Plan_RO_Item__c WHERE Account_Plan__c = :planId
            ORDER BY Score__c DESC NULLS LAST, CreatedDate LIMIT 1000
        ]) {
            ROItemInfo ri = new ROItemInfo();
            ri.itemId = i.Id;
            ri.planId = i.Account_Plan__c;
            ri.sectionId = i.Section__c;
            ri.sectionName = i.Custom_Section_Name__c;
            ri.title = i.Title__c;
            ri.probability = i.Probability__c;
            ri.effectivity = i.Effectivity__c;
            ri.score = i.Score__c;
            ri.comments = i.Comments__c;
            ri.fieldValues = i.Field_Values__c;
            result.add(ri);
        }
        return result;
    }

    /** Saved trade term rows of the plan. */
    private static List<TradeTermInfo> loadTradeTerms(Id planId) {
        List<TradeTermInfo> result = new List<TradeTermInfo>();
        for (Account_Plan_Trade_Term__c t : [
            SELECT Id, Term__c, Current_Year__c, Proposed_Next_Year__c, Est_Impact__c, Comments__c
            FROM Account_Plan_Trade_Term__c WHERE Account_Plan__c = :planId LIMIT 200
        ]) {
            TradeTermInfo ti = new TradeTermInfo();
            ti.termId = t.Id;
            ti.term = t.Term__c;
            ti.currentYear = t.Current_Year__c;
            ti.proposedNextYear = t.Proposed_Next_Year__c;
            ti.estImpact = t.Est_Impact__c;
            ti.comments = t.Comments__c;
            result.add(ti);
        }
        return result;
    }

    /** Creates or updates an R&O item of the plan. */
    @AuraEnabled(cacheable=false)
    public static Id saveROItem(ROItemInfo item) {
        try {
            if (String.isBlank(item.title)) {
                throw new AuraHandledException('Enter a title for the item.');
            }
            if (item.probability != null && (item.probability < 1 || item.probability > 5)) {
                throw new AuraHandledException('Probability must be between 1 and 5.');
            }
            if (item.effectivity != null && (item.effectivity < 1 || item.effectivity > 5)) {
                throw new AuraHandledException('Impact must be between 1 and 5.');
            }
            Account_Plan_RO_Item__c r = new Account_Plan_RO_Item__c(
                Title__c = item.title,
                Section__c = item.sectionId,
                Custom_Section_Name__c = item.sectionName,
                Probability__c = item.probability,
                Effectivity__c = item.effectivity,
                Comments__c = item.comments,
                Field_Values__c = item.fieldValues
            );
            if (item.itemId == null) {
                r.Account_Plan__c = item.planId;
                insert Security.stripInaccessible(AccessType.CREATABLE, new List<Account_Plan_RO_Item__c>{ r }).getRecords();
            } else {
                r.Id = item.itemId;
                update Security.stripInaccessible(AccessType.UPDATABLE, new List<Account_Plan_RO_Item__c>{ r }).getRecords();
            }
            return r.Id;
        } catch (AuraHandledException e) {
            throw e;
        } catch (Exception e) {
            throw new AuraHandledException('Unable to save the item: ' + e.getMessage());
        }
    }

    /** Deletes an R&O item. */
    @AuraEnabled(cacheable=false)
    public static void deleteROItem(Id itemId) {
        try {
            delete [SELECT Id FROM Account_Plan_RO_Item__c WHERE Id = :itemId];
        } catch (Exception e) {
            throw new AuraHandledException('Unable to delete the item: ' + e.getMessage());
        }
    }

    /** Saves all trade term rows of the plan, updating existing rows by term and inserting the rest. */
    @AuraEnabled(cacheable=false)
    public static void saveTradeTerms(Id planId, List<TradeTermInfo> terms) {
        try {
            Map<String, Id> existing = new Map<String, Id>();
            for (Account_Plan_Trade_Term__c t : [
                SELECT Id, Term__c FROM Account_Plan_Trade_Term__c WHERE Account_Plan__c = :planId LIMIT 200
            ]) {
                existing.put(t.Term__c, t.Id);
            }
            List<Account_Plan_Trade_Term__c> toInsert = new List<Account_Plan_Trade_Term__c>();
            List<Account_Plan_Trade_Term__c> toUpdate = new List<Account_Plan_Trade_Term__c>();
            for (TradeTermInfo ti : terms) {
                Account_Plan_Trade_Term__c t = new Account_Plan_Trade_Term__c(
                    Term__c = ti.term,
                    Current_Year__c = ti.currentYear,
                    Proposed_Next_Year__c = ti.proposedNextYear,
                    Est_Impact__c = ti.estImpact,
                    Comments__c = ti.comments
                );
                if (existing.containsKey(ti.term)) {
                    t.Id = existing.get(ti.term);
                    toUpdate.add(t);
                } else if (String.isNotBlank(ti.currentYear) || String.isNotBlank(ti.proposedNextYear)
                    || ti.estImpact != null || String.isNotBlank(ti.comments)) {
                    // Rows left empty are not stored
                    t.Account_Plan__c = planId;
                    toInsert.add(t);
                }
            }
            if (!toUpdate.isEmpty()) {
                update Security.stripInaccessible(AccessType.UPDATABLE, toUpdate).getRecords();
            }
            if (!toInsert.isEmpty()) {
                insert Security.stripInaccessible(AccessType.CREATABLE, toInsert).getRecords();
            }
        } catch (Exception e) {
            throw new AuraHandledException('Unable to save the trade terms: ' + e.getMessage());
        }
    }

    /** Finds the plan of the previous year for the same distributor, if any. */
    private static LastYearInfo loadLastYear(Account_Plan__c p) {
        if (p.Year__c == null || !p.Year__c.isNumeric()) {
            return null;
        }
        String prior = String.valueOf(Integer.valueOf(p.Year__c) - 1);
        List<Account_Plan__c> prev = [
            SELECT Year__c, Estimated_Sales_for_the_Year__c, Last_Year_Sales__c,
                   Share_of_Wallet__c, Distributor_Potential__c
            FROM Account_Plan__c
            WHERE Account__c = :p.Account__c AND Year__c = :prior LIMIT 1
        ];
        if (prev.isEmpty()) {
            return null;
        }
        LastYearInfo info = new LastYearInfo();
        info.year = prev[0].Year__c;
        info.estimatedSales = prev[0].Estimated_Sales_for_the_Year__c;
        info.lastYearSales = prev[0].Last_Year_Sales__c;
        info.shareOfWallet = prev[0].Share_of_Wallet__c;
        info.distributorPotential = prev[0].Distributor_Potential__c;
        return info;
    }
}
