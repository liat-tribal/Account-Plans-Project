public with sharing class ROAdminController {

    /** Extra field of a section. */
    public class FieldInfo {
        @AuraEnabled public Id fieldId { get; set; }
        @AuraEnabled public String name { get; set; }
        @AuraEnabled public String fieldType { get; set; }
        @AuraEnabled public Decimal displayOrder { get; set; }
        @AuraEnabled public Boolean active { get; set; }
        @AuraEnabled public String comments { get; set; }
    }

    /** Section with its fields. */
    public class SectionInfo {
        @AuraEnabled public Id sectionId { get; set; }
        @AuraEnabled public String name { get; set; }
        @AuraEnabled public String polarity { get; set; }
        @AuraEnabled public Decimal displayOrder { get; set; }
        @AuraEnabled public Boolean active { get; set; }
        @AuraEnabled public Boolean showProbabilityEffectivity { get; set; }
        @AuraEnabled public String comments { get; set; }
        @AuraEnabled public List<FieldInfo> fields { get; set; }
    }

    private static String userCompany() {
        return [SELECT Usage_Company__c FROM User WHERE Id = :UserInfo.getUserId() LIMIT 1].Usage_Company__c;
    }

    /** Loads the sections (and their fields) of the current user's country. */
    @AuraEnabled(cacheable=false)
    public static List<SectionInfo> getSections() {
        try {
            String company = userCompany();
            Map<Id, SectionInfo> byId = new Map<Id, SectionInfo>();
            List<SectionInfo> result = new List<SectionInfo>();
            for (RO_Section__c s : [
                SELECT Id, Name, Polarity__c, Display_Order__c, Active__c, Show_Probability_Effectivity__c, Comments__c
                FROM RO_Section__c WHERE Usage_Company__c = :company
                ORDER BY Display_Order__c NULLS LAST, Name
            ]) {
                SectionInfo si = new SectionInfo();
                si.sectionId = s.Id;
                si.name = s.Name;
                si.polarity = s.Polarity__c;
                si.displayOrder = s.Display_Order__c;
                si.active = s.Active__c;
                si.showProbabilityEffectivity = s.Show_Probability_Effectivity__c;
                si.comments = s.Comments__c;
                si.fields = new List<FieldInfo>();
                byId.put(s.Id, si);
                result.add(si);
            }
            for (RO_Field__c f : [
                SELECT Id, Name, Section__c, Field_Type__c, Display_Order__c, Active__c, Comments__c
                FROM RO_Field__c WHERE Section__c IN :byId.keySet()
                ORDER BY Display_Order__c NULLS LAST, Name
            ]) {
                FieldInfo fi = new FieldInfo();
                fi.fieldId = f.Id;
                fi.name = f.Name;
                fi.fieldType = f.Field_Type__c;
                fi.displayOrder = f.Display_Order__c;
                fi.active = f.Active__c;
                fi.comments = f.Comments__c;
                byId.get(f.Section__c).fields.add(fi);
            }
            return result;
        } catch (Exception e) {
            throw new AuraHandledException('Could not load R&O sections: ' + e.getMessage());
        }
    }

    /** Creates or updates a section for the current user's country. */
    @AuraEnabled(cacheable=false)
    public static Id saveSection(SectionInfo section) {
        try {
            RO_Section__c s = new RO_Section__c(
                Name = section.name,
                Polarity__c = section.polarity,
                Display_Order__c = section.displayOrder,
                Active__c = section.active == true,
                Show_Probability_Effectivity__c = section.showProbabilityEffectivity == true,
                Comments__c = section.comments
            );
            if (section.sectionId != null) {
                s.Id = section.sectionId;
            } else {
                s.Usage_Company__c = userCompany();
            }
            upsert s;
            return s.Id;
        } catch (Exception e) {
            throw new AuraHandledException('Could not save the section: ' + e.getMessage());
        }
    }

    /** Creates or updates an extra field of a section. */
    @AuraEnabled(cacheable=false)
    public static void saveField(Id sectionId, FieldInfo fieldInfo) {
        try {
            RO_Field__c f = new RO_Field__c(
                Name = fieldInfo.name,
                Field_Type__c = fieldInfo.fieldType,
                Display_Order__c = fieldInfo.displayOrder,
                Active__c = fieldInfo.active == true,
                Comments__c = fieldInfo.comments
            );
            if (fieldInfo.fieldId != null) {
                f.Id = fieldInfo.fieldId;
            } else {
                f.Section__c = sectionId;
            }
            upsert f;
        } catch (Exception e) {
            throw new AuraHandledException('Could not save the field: ' + e.getMessage());
        }
    }

    /** Removes an extra field of a section. */
    @AuraEnabled(cacheable=false)
    public static void deleteField(Id fieldId) {
        try {
            delete [SELECT Id FROM RO_Field__c WHERE Id = :fieldId];
        } catch (Exception e) {
            throw new AuraHandledException('Could not remove the field: ' + e.getMessage());
        }
    }
}
