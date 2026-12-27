public with sharing class PlanFieldAdminController {

    /** Admin-defined field (growth column, close field or close instruction text). */
    public class DefinitionInfo {
        @AuraEnabled public Id definitionId { get; set; }
        @AuraEnabled public String name { get; set; }
        @AuraEnabled public String area { get; set; }
        @AuraEnabled public String fieldType { get; set; }
        @AuraEnabled public String options { get; set; }
        @AuraEnabled public Decimal displayOrder { get; set; }
        @AuraEnabled public Boolean active { get; set; }
    }

    private static String userCompany() {
        return [SELECT Usage_Company__c FROM User WHERE Id = :UserInfo.getUserId() LIMIT 1].Usage_Company__c;
    }

    /** Loads the definitions of the current user's country. */
    @AuraEnabled(cacheable=false)
    public static List<DefinitionInfo> getDefinitions() {
        try {
            String company = userCompany();
            List<DefinitionInfo> result = new List<DefinitionInfo>();
            for (Plan_Field_Definition__c d : [
                SELECT Id, Name, Area__c, Field_Type__c, Options__c, Display_Order__c, Active__c
                FROM Plan_Field_Definition__c
                WHERE Usage_Company__c = :company
                ORDER BY Area__c, Display_Order__c NULLS LAST, Name
            ]) {
                DefinitionInfo di = new DefinitionInfo();
                di.definitionId = d.Id;
                di.name = d.Name;
                di.area = d.Area__c;
                di.fieldType = d.Field_Type__c;
                di.options = d.Options__c;
                di.displayOrder = d.Display_Order__c;
                di.active = d.Active__c;
                result.add(di);
            }
            return result;
        } catch (Exception e) {
            throw new AuraHandledException('Could not load the plan fields: ' + e.getMessage());
        }
    }

    /** Creates or updates a definition for the current user's country. */
    @AuraEnabled(cacheable=false)
    public static void saveDefinition(DefinitionInfo definition) {
        try {
            if (definition == null || String.isBlank(definition.name)) {
                throw new AuraHandledException('The field label is required.');
            }
            if (String.isBlank(definition.area) || String.isBlank(definition.fieldType)) {
                throw new AuraHandledException('Area and field type are required.');
            }
            Plan_Field_Definition__c d = new Plan_Field_Definition__c(
                Name = definition.name,
                Area__c = definition.area,
                Field_Type__c = definition.fieldType,
                Options__c = definition.options,
                Display_Order__c = definition.displayOrder,
                Active__c = definition.active == true
            );
            if (definition.definitionId != null) {
                d.Id = definition.definitionId;
            } else {
                d.Usage_Company__c = userCompany();
            }
            upsert d;
        } catch (AuraHandledException e) {
            throw e;
        } catch (Exception e) {
            throw new AuraHandledException('Could not save the plan field: ' + e.getMessage());
        }
    }
}
