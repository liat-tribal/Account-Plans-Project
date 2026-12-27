## 1. Executive Summary

This deployment delivers a comprehensive Account Planning solution that enables sales representatives and country managers to build, track, and manage account growth strategies in a single, integrated workspace. The solution replaces fragmented planning processes with a unified platform where reps can define growth targets by competitor, segment, and crop; manage action plans with missions and tasks; capture risks and opportunities; and negotiate trade terms—all while maintaining visibility into account performance against targets. Country managers gain administrative control over the R&O structure and custom field definitions, allowing each country to tailor the planning framework to local business needs without code changes. The system supports a national task approval workflow, enabling managers to promote high-value personal tasks to a shared national pool that all reps can leverage, driving consistency and best-practice sharing across the organization.

## 2. Manual Configuration Steps

### Permission Set Assignments
- Assign the **Account_Plan_User** permission set to all sales representatives who will use the Account Planning workspace.
- Assign the **Account_Plan_Manager** permission set to country sales managers who will approve task promotions, maintain the national task list, and configure R&O sections and plan field definitions.

### National Task Approver Configuration
- Navigate to **Setup > Custom Metadata Types > National Task Approver** and create one record per country:
  - **Usage Company**: Enter the country code (e.g., "DE", "FR") matching the Account Plan's Usage_Company__c field.
  - **Approver Queue**: Enter the API name (DeveloperName) of the queue that will approve task promotions for that country (e.g., "DE_National_Task_Approvers"). Ensure the queue exists in Setup > Queues before creating this record.

### R&O Section and Field Seeding
- After deployment, the first manager from each country to open the **R&O Admin** tab will trigger automatic seeding of five default R&O sections (Strengths, Weaknesses, Opportunities, Threats, Risks) with default settings. No manual action is required; the sections are created on first access.

### Account Plan Priority Setup (Optional)
- If using the Trade Terms "Supports Priority" field, create Account Plan Priority records per plan in the Account Plan record detail view. Priorities (P1, P2, etc.) are plan-specific and must be entered manually; they are not auto-populated.

### Data Validation
- Verify that all Account records have Billing Latitude and Billing Longitude populated for accounts that should appear on the map in the Account Visit Overview (if that feature is deployed separately).
- Confirm that Invoice records are linked to Accounts via the Account_Name__c field so that sales trends and last-year sales calculations are accurate.

### No Quick Actions or Custom Buttons to Add
- All components in this deployment are Lightning Web Components and Apex controllers; no Quick Actions or custom buttons require manual layout configuration.

## 3. How to Use This Solution

### For Sales Representatives

**Accessing the Account Plan:**
1. Open the **Key Account Plans** app from the app launcher.
2. Click on an Account Plan record or navigate to an Account and select the **Accounts Plan** tab.
3. The workspace opens with four main sections: **Who is Who**, **Account Analysis**, **Risks & Opportunities**, and **Trade Terms**.

**Who is Who Tab:**
- View all contacts at the account with their relationship rating (1–10, color-coded: red 1–4, yellow 5–7, green 8–10) and influence on customers (1–10, same color scheme).
- Click **Add contact** to add a contact to the plan; click **Remove** to hide a contact from this plan only (the contact record is not deleted).
- Click a contact row to open a pop-up where you can edit comments and save them.

**Account Analysis Tab:**
- **Current Status Card**: Shows target sales, growth needed, and a status badge (green "On track" ≥100%, yellow "Close" 75–99%, orange "At risk" 50–74%, red "Off track" <50%).
- **Growth Tabs** (By Competitor, By Segment & Brand, By Crop & Brand, Other Growth Territories):
  - **By Competitor**: Enter competitors, their share of wallet, your planned share gain, and how you plan to win. Add/remove rows with the **Add competitor** button and row actions.
  - **By Segment & Brand**: Enter segments and brands from your account's invoice history, last year's sales, planned growth (% or value), and how you plan to win. Status badges show performance per segment.
  - **By Crop & Brand**: View brands grouped by crop (from the system's crop-brand mapping). Enter "How we win" text per crop-brand combination. Brands are auto-shown if they appear in By Segment & Brand.
  - **Other Growth Territories**: Add new territories (regions, commercial areas) with expected value to win.
- **Balance**: Automatically calculated; shows remaining growth needed after accounting for competitor gains and other territories.
- **Use Last Year Button**: Fills Base Sales from last year's sales; then enter a growth % to calculate the target.

**Action Plan Tab:**
- Create missions (umbrella projects) and tasks (work items) to achieve growth goals.
- **New Mission**: Opens a pop-up to enter mission name, goal, due date, and priority.
- **New Task**: Opens a pop-up to enter task description, type (National or Personal), relates-to item (optional), due date, and priority. Tasks can be linked to a mission.
- **Task Status**: Change status from Planned → In Progress → Done. When marking Done, a pop-up appears to enter closing comments, assessment (Low/Medium/High), and whether help was received.
- **Apply to National** (managers only): Flag a personal task to promote it to the national task list; the country approver will review and approve or reject it.
- **Reopen**: If a task is Done, click Reopen to change status back to In Progress without losing closing data.

**Risks & Opportunities Tab:**
- View R&O items organized by section (Strengths, Weaknesses, Opportunities, Threats, Risks, and any custom sections).
- **Add Item**: Click the **+ New item** button in a section to add a risk or opportunity.
- **Edit/Remove**: Click row actions to edit or remove items.
- Fields shown depend on admin configuration (Probability, Impact, Score, and custom fields).

**Trade Terms Tab:**
- View 10 fixed trade-term rows (Payment terms, discounts, delivery, marketing fund, returns policy, etc.).
- Enter current year and proposed next year values; numeric rows show a calculated change.
- Enter estimated impact (EUR 000s) and comments.
- Optionally link each term to a priority (P1, P2, etc.) if priorities are defined for the plan.
- **Local Growth Incentives** table below shows incentive rows with scope, trigger KPI, target, value, cost, and payment timing.

**Sales Trends (On-Demand):**
- Click **Show sales trends** to open a pop-up with a 3-year sales trend chart.
- Toggle between monthly and quarterly views.
- Filter by segment if needed.
- Close the pop-up when done.

### For Country Managers

**R&O Admin Tab:**
1. Open the **Key Account Plans** app and click the **R&O Admin** tab.
2. View the list of R&O sections for your country.
3. **Edit a Section**: Click the pencil icon to rename, change polarity (Positive/Negative), toggle "Show Probability & Impact", or add comments.
4. **Add a Section**: Click **+ New section** to create a custom section.
5. **Reorder Sections**: Use the up/down arrows to change display order.
6. **Deactivate a Section**: If a section has items in plans, click **Deactivate** instead of Delete; items are kept but the section is hidden from reps.
7. **Manage Fields**: Within each section, add Text, Number, or Rating fields. Inactive fields are hidden but values are retained.

**Plan Fields Admin Tab:**
1. Open the **Key Account Plans** app and click the **Plan Fields Admin** tab.
2. View tabs for each area: Growth Competitor, Growth Segment, Growth Territory, Action Plan, Trade Term, Incentive, New Task, Close Task, Close Mission.
3. **Add a Field**: Click **+ New field** in an area to define a custom column (Text, Number, or Picklist).
4. **Instruction Text**: In Close Task and Close Mission areas, add an Instruction field to display guidance text at the top of the close pop-up.
5. **Reorder Fields**: Use arrows to change display order within an area.
6. **Deactivate Fields**: If a field has values in plans, click **Deactivate**; values are kept but the field is hidden.

**National Tasks Admin Tab:**
1. Open the **Key Account Plans** app and click the **National Tasks Admin** tab.
2. View KPI tiles showing total national tasks, active tasks, and pending approvals.
3. **Pool Table**: Lists all national tasks with type (Mission/Task), usage count, and actions.
   - If a task is used in plans: **Edit** or **Deactivate** (no Delete).
   - If unused: **Edit** or **Delete**.
4. **Waiting for Approval List**: Shows personal tasks pending promotion approval.
   - Click **Edit** to view details.
   - Click **Approve** to promote the task to the national list (optionally edit details first).
   - Click **Reject** to decline the promotion and provide feedback.

## 4. Technical Summary

This deployment introduces a comprehensive data model and Lightning Web Component-based UI for account planning. The solution comprises **15 new custom objects** (Account_Plan_Task__c, National_Task__c, Account_Plan_RO_Item__c, RO_Section__c, RO_Field__c, Plan_Field_Definition__c, Account_Plan_Trade_Term__c, Account_Plan_Incentive__c, Account_Plan_Contact_Influence__c, Account_Plan_Activity__c, Account_Plan_Product__c, Account_Plan_Crop_Brand__c, Plan_Project__c, Task_Mission__c, and one custom metadata type National_Task_Approver__mdt), **40+ custom fields** across existing and new objects, **3 Lightning Web Components** (accountPlanWorkspace, roAdmin, planFieldAdmin, nationalTaskAdmin), **4 Apex controllers** (AccountPlanController, ROAdminController, PlanFieldAdminController, NationalTaskAdminController), **2 record-triggered flows** (National_Task_Approver_Stamp for before-save stamping of approver queues, National_Task_Promotion_Approval for orchestrating the approval process), and **1 companion flow** (National_Task_Promotion_Outcome) for handling approval outcomes. The architecture uses JSON fields (Custom_Values__c, Close_Values__c, Field_Values__c) to store admin-defined column values without creating new Salesforce fields, enabling country managers to add custom columns dynamically. Sharing is controlled by master-detail relationships, ensuring reps see only records they have access to. The solution integrates with existing Invoice and Contact Report data to populate sales trends and last-visit dates, and leverages the existing Crop and Product_Brand objects for the By Crop & Brand view.

---

## Appendix — Requirements

## Introduction

Adama sales representatives need a single screen that shows their Accounts, when each Account was last visited, and where those Accounts are on a map, so they can plan visits and build a visit route. This project extends the existing Account and Contact_Report__c data. It reads last-visit information from Contact Reports, which are created automatically from Events of the Contact Report Event record type, and uses the standard Billing latitude and longitude on Account for the map. The first version is read-only and shows live data for the selected salesperson. It does not change how visits are logged today.

## Requirements

### 1. CRM Data Changes
**Status:** approved

**User Story:** As an admin, I want the data model extended only where needed so that the account visit map and route screen has the data it needs.

**Acceptance Criteria:**
- No new custom objects are created; the screen reads existing Account, Contact_Report__c and Event data.
- Existing fields used: Account.BillingLatitude, Account.BillingLongitude, Account.BillingGeocodeAccuracy, Account.OwnerId, Contact_Report__c.Account__c, Contact_Report__c.Task_Start_Date_Time__c (set automatically from the Event start by EventTriggerHandler), Contact_Report__c.Date__c and Contact_Report__c.Visit_Date_2__c (both labelled 'Visit Date', filled manually or by an integration).
- Last visit date for an Account is the most recent of Task_Start_Date_Time__c, Date__c and Visit_Date_2__c across its Contact Reports (Visit_Date_2__c converted to a date).
- A new formula or rollup field on Account for last visit date is added only if the screen cannot calculate it at query time; the design decision is left to the Architect.
- No changes are made to the existing Event/Contact Report sync (EventTrigger, EventTriggerHandler, Sync_ContactReport_and_Event__mdt).

### 2. Salesperson Account Visit Overview
**Status:** approved

**User Story:** As a sales representative, I want to see my Accounts with their last visit date so that I know which customers I have not visited recently.

**Acceptance Criteria:**
- A Lightning screen lists Accounts owned by the selected salesperson; a manager can select another salesperson, a rep sees their own by default.
- Each row shows Account name, billing city, last visit date, days since last visit, and whether the Account has coordinates.
- Accounts with no Contact Report show 'Never visited' for last visit.
- The list can be sorted by days since last visit and filtered by a minimum number of days since last visit.
- Data shown is live from Salesforce, not cached.

### 3. Account Map
**Status:** approved

**User Story:** As a sales representative, I want to see my Accounts on a map so that I can see which customers are close to each other.

**Acceptance Criteria:**
- Accounts with Billing latitude and longitude are shown as map markers, with the Account name and last visit date visible on selection.
- Map markers reflect the same salesperson and filters as the list.
- Accounts without coordinates are not plotted, and the screen shows how many were left out and lists them.
- Selecting a marker or a list row highlights the other.

### 4. Visit Route Building
**Status:** approved

**User Story:** As a sales representative, I want to pick Accounts and put them in a visiting order so that I can plan an efficient route for my visits.

**Acceptance Criteria:**
- The user can add Accounts to a route from the list or the map and reorder or remove them.
- The route is shown on the map as numbered stops in order, with the stop count.
- Only Accounts with coordinates can be added to a route.
- The user can open the route in an external map application via a link built from the stops' coordinates.
- Saving a route as a record, and automatic route optimisation, are out of scope for the first version unless the user asks for them.

### 5. Access and Placement
**Status:** approved

**User Story:** As an admin, I want the screen available to the right users from a Lightning app so that salespeople can open it easily.

**Acceptance Criteria:**
- The screen is delivered as a Lightning Web Component on a Lightning App Page, with a custom tab.
- A permission set grants access to the component's Apex class, the tab and read access to the fields listed in CRM Data Changes.
- Users only see Accounts and Contact Reports their existing sharing already allows.

**Related Elements:** PS_AccountPlanUser, CA_KeyAccountPlans

### 6. Who is Who: Influence on Customers
**Status:** approved

**User Story:** As a sales representative, I want to rate each contact's influence on customers from 1 to 10 per Account Plan so that I can see who matters most and how that changes from year to year.

**Acceptance Criteria:**
- NEW object: Account Plan Contact Influence (Account_Plan_Contact_Influence__c) with a master-detail to Account_Plan__c, a lookup to Contact, and a number field Influence_on_Customers__c (1-10, 2,0). One record per contact per Account Plan; duplicates are prevented.
- The existing Contact.Relationship_Rating__c and Contact.Rating_Comments__c are not changed; only the influence value is stored per plan.
- The Who is Who tab in the accountPlanWorkspace component shows a new 'Influence on customers' column next to the relationship rating, editable with values 1-10; values outside 1-10 are rejected.
- The influence value shows as a badge with the number, using the same colours as the rating: red for 1-4, yellow for 5-7, green for 8-10 (same thresholds as the relationship rating).
- Save ratings saves the influence value together with the rating and comments, creating or updating the influence record for that contact and plan.
- A contact with no influence record for the plan shows an empty value; a new plan year does not copy values from last year's plan.
- AccountPlanController loads and saves the influence values; the Account_Plan_User permission set grants access to the new object and field, and users only see records their Account Plan sharing allows.

**Related Elements:** CO_AccountPlanContactInfluence, NF_InfluenceOnCustomers, TF_InfluenceUniqueKey, AC_AccountPlanController, LF_InfluenceContact, PS_AccountPlanUser, LWC_accountPlanWorkspace, MDF_InfluencePlan

### 7. Account Plan Screen: Review Changes (1/5)
**Status:** approved

**User Story:** As a sales representative, I want the Account Plan screen to be cleaner, let me add and remove rows, set the target my way and see where I stand against it, so that planning is quick and clear.

**Acceptance Criteria:**
- Target Sales: the user can click 'Use last year' (fills the figure from last year's sales) or enter the figures manually (last year sales, growth % or target); both ways are saved on the Account Plan.
- The Current Status card (target, growth needed, status badge) is defined in 'Account Analysis and Growth on One Screen (2/5)'; it replaces the former 'Invoiced so far' and 'Estimated / forecast' tiles.
- The section 'Other activities' is now 'Other growth territories' (new territories only), as defined in 'Account Analysis and Growth on One Screen (2/5)'.
- Sales Trends is no longer a section or tab on the page. The 'Show sales trends' button and its pop-up (3-year trend, monthly or quarterly toggle, segment filter, Close button) are available on demand, as defined in 'Account Tab and On-Demand Sales Trends'.
- Every editable table (Who is Who, By competitor, By segment & brand, Other growth territories, Action Plan tasks/missions) has an Add option and an Add/Remove (or Delete) option on every row; each removal asks for confirmation first. Top products is calculated from invoices and stays read-only.
- In Who is Who, Remove hides the contact from this plan's list and deletes that contact's rating and influence for this plan only; the Contact record itself is never deleted and other plans and years are not affected. Add brings a contact of the account back onto the plan. Who is Who then lists only the contacts added to the plan, so the plan must remember which contacts belong to it (design left to the Architect, e.g. the existing Account Plan Contact Influence record per contact per plan).
- Section cards have a cleaner, more polished look: clear header, consistent spacing, action buttons on the right. Where a section has two views, the user switches with a toggle or drop-down.
- Who is Who: clicking a contact opens a contact-card pop-up that includes an editable Comments field (Contact.Rating_Comments__c), kept in sync with the comments in the table row, with its own Save button.
- No AI-generated summaries or text appear anywhere in the tool.
- The Account_Plan_User permission set grants the delete access needed for the removable rows; users only change records their sharing allows.

**Related Elements:** CO_AccountPlanActivity, CO_AccountPlanContactInfluence, AC_AccountPlanController, PS_AccountPlanUser, LWC_accountPlanWorkspace, CF_BaseSales, FF_TargetSales, RP_KeyAccountPlans

### 9. Account Plan Screen: Action Plan, Relates To and Mission Progress (3/5)
**Status:** approved

**User Story:** As a sales representative, I want the Action Plan to link each task to what it is about and show how far each mission has got, so that I can see what every task supports and which missions are still open.

**Acceptance Criteria:**
- 'Work Plan' is renamed 'Action Plan' everywhere: tab or section title, buttons, pop-ups, messages, labels and the component text.
- In the New task pop-up, a 'Relates to' field works in two steps: the user first picks the type (Competitor, Segment & brand, Other growth territory, R&O item), then picks the specific item from a list for that type. The field is optional.
- The item list follows the type. Competitor: the plan's competitor rows. Segment & brand: the rows entered in the plan's 'By segment & brand' tab. Other growth territory: the plan's Other growth territories rows. R&O item: the plan's strengths, weaknesses, opportunities, threats and risks, each shown with its kind.
- The R&O item list comes from the plan's R&O items defined in 'Risks & Opportunities Structure Set by Admins (4/5)'.
- The chosen type and item are saved on the task, shown in the task row as 'Relates to', and can be changed or cleared when editing the task. The existing optional Competitor link on a task is kept.
- In the task row the Relates to type is shown as a tag and the item inside a circled badge. Deleting a linked item does not delete the task
- Every mission row always shows its progress as 'X of Y tasks done' and a progress bar with the %, where a task counts as done when its status is Done. A mission with no tasks shows '0 of 0 tasks'.
- Progress updates as soon as a task is added, removed or its status changes, and is calculated live (not typed in by the user).
- Mission progress is shown for missions that are started and not closed as well as for closed ones.
Action Plan card layout: one SLDS card titled 'Action Plan · <Account> – <Year>' with a task icon and 'New mission' (neutral) and 'New task' (brand) buttons in the header.
The Action Plan table columns are: Item, Priority, Relates to, Source, Due, Status / progress, and an actions column. The former 'Type' column is renamed 'Source' and shows National, or Personal with a 'Pending approval' badge while a promotion to national is awaiting approval.
Missions are shown as highlighted, collapsible group rows with a Mission badge, priority, Relates to, due date, 'X of Y tasks done · N%' with a progress bar, and an edit icon.
Tasks are indented under their mission with a Task badge and the text 'Mission: <name>' under the task title. There is no Step level: levels are only Mission and Task (Priority > Mission > Task); a task is the smallest unit and its details go in its description field. The '+ Step' action, 'New step' pop-up and step rows are removed everywhere. Tasks show status badges (Done green, In Progress yellow, Planned neutral).
Tasks that have no mission are grouped under a collapsible row 'Tasks without mission'.
The Action Plan sits directly below the Growth section (Other growth territories and Balance) on the Account Analysis screen.
Apply to National (managers only, Account_Plan_Manager) is available when creating and also later on an existing personal task or mission; missions can be national too, with the same country approval.
Date fields (Due date etc.) use a polished SLDS date picker with a calendar icon.
Close task and Close mission pop-ups are set by the admin per country (Usage Company): the admin chooses which fields appear (Received help is one optional field) and writes an instruction text shown at the top (e.g. 'When closing a task please report: a, b, c, d').
Assessment fields are also defined by the admin per country (label, type, order, active flag) in an admin screen like R&O Admin; reps fill them in when closing; Account_Plan_Manager maintains the definitions, Account_Plan_User has read access (design left to the Architect).

**Related Elements:** PF_TaskRelatesToType, TF_TaskRelatesToId, AC_AccountPlanController, TF_ROItemTitle, PS_AccountPlanUser, LWC_accountPlanWorkspace, TF_TaskRelatesTo, LTAF_TaskClosingComments, NF_MissionAssessment, LTAF_MissionClosingComments, PF_MissionReceivedHelp, TF_NationalTaskCountry, PF_TaskAssessmentLevel, PF_TaskHelpFrom, CF_TaskEstValue, PF_TaskLevel, LF_TaskParent, TF_TaskGoal, PF_TaskType, PF_TaskStatus, PS_AccountPlanManager, CO_PlanFieldDefinition, TF_FieldDefCountry, PF_FieldDefArea, PF_FieldDefType, LTAF_FieldDefOptions, NF_FieldDefOrder, CF_FieldDefActive, LTAF_TaskCloseValues, PF_NationalTaskType, DF_TaskStartDate, LTAF_TaskNationalDetails, AC_PlanFieldAdminController, LWC_planFieldAdmin, AP_PlanFieldAdmin, CT_PlanFieldAdmin, AF_NationalTaskPromotionOutcome, AC_NationalTaskAdminController, LWC_nationalTaskAdmin, LTAF_TaskApprovalComments, LTAF_NationalTaskComments, LTAF_FieldDefComments

### 10. Account Plan Screen: Risks & Opportunities Structure Set by Admins (4/5)
**Status:** approved

**User Story:** As an admin, I want to define the sections and extra fields of the Risks & Opportunities (R&O) area myself, so that each country can capture the R&O information it needs without a code change.

**Acceptance Criteria:**
- Admins define the R&O structure in Setup: a list of sections, delivered with five starting sections (Strengths, Weaknesses, Opportunities, Threats, Risks), each with a label and display order; sections can be added, renamed, reordered and deactivated without a code change (design left to the Architect, e.g. custom metadata types).
- Admins can add fields to a section, each of type Text or Number, with a label, order and an active flag; no other field types are offered in the first version.
- The R&O area in the Account Plan screen shows the active sections and fields as defined by admins; reps add, edit and remove R&O items per plan, filling the admin-defined fields (Add and Remove with confirmation, as in Review Changes 1/5).
- Number fields accept numbers only, and every numeric value in the R&O area (Probability, Impact, Score, Number fields) is shown colour coded following the section polarity. Impact is the Effectivity field relabelled (1-5, how big the effect is if the item happens), Probability is 1-5, and Score = Probability x Impact (1-25) ranks items within a section; hovering over the Score column header shows this explanation.
- R&O items entered in the plan are the source for the 'R&O item' choice in 'Relates to' on Action Plan tasks, each shown with its section.
- SWOT is shown as a grid of four quadrants side by side (Strengths, Weaknesses, Opportunities, Threats), each with its items and its own '+ New item' button; Risks stays below the grid as its own section, and any other active section is shown below the grid too. The admin can set each section active or inactive per country (Usage Company); inactive sections (and their quadrants) are hidden for reps, their items are kept, and the remaining quadrants fill the grid. Only admins can change the structure; reps can only fill in items.

**Related Elements:** CO_AccountPlanROItem, LTAF_ROItemValues, AC_AccountPlanController, TF_ROItemSection, TF_ROItemTitle, PS_AccountPlanUser, LWC_accountPlanWorkspace, MDF_ROItemPlan, CO_ROSection, CO_ROField, NF_ROItemProbability, NF_ROItemEffectivity, TF_ROItemCustomSection, LTAF_ROItemComments, CO_User, TF_UserUsageCompany, TF_ROSectionCountry, PF_ROSectionPolarity, CF_ROSectionShowScores, AC_ROAdminController, LWC_roAdmin, AP_ROAdmin, CT_ROAdmin, PS_AccountPlanManager, CA_KeyAccountPlans, NF_ROSectionDisplayOrder, CF_ROSectionIsActive, MDF_ROFieldSectionRef, PF_ROFieldDataType, NF_ROFieldDisplayOrder, CF_ROFieldIsActive, LTAF_ROSectionComments, LTAF_ROFieldComments

### 11. Account Plan Screen: Trade Terms Tab (5/5)
**Status:** approved

**User Story:** As a sales representative, I want a Trade Terms tab where I record the current terms and propose next year's terms with their impact, so that I can see what each change is worth and which priority it supports.

**Acceptance Criteria:**
- A new 'Trade Terms' tab in the Account Plan screen shows a table the rep can fill in, saved per Account Plan.
- Rows (fixed list): Payment terms (days); Early payment discount %; On-invoice discount %; Off-invoice / year-end rebate %; Early order / pre-season discount %; Price list / price protection; Delivery terms; Marketing / co-op fund; Returns policy; Other.
- Columns: Current year; Proposed next year; Change; Est. impact (EUR 000s); Comments; Supports priority (P#).
- Current year and Proposed next year accept numbers for the days and % rows and free text for Price list / price protection, Delivery terms, Marketing / co-op fund, Returns policy and Other.
- Change is calculated, not typed: for numeric rows it is Proposed next year minus Current year; for text rows (Price list / price protection, Delivery terms, Marketing / co-op fund, Returns policy, Other) it shows 'Changed' when Proposed next year differs from Current year and '—' when they are the same or empty. A Total row at the bottom of the table sums Est. impact (EUR 000s) across all rows, colour coded like the row values; Total has no Change value.
- Est. impact (EUR 000s) is a number entered by the rep; the Change and Est. impact values are colour coded (green positive, red negative, grey zero or empty);
- Supports priority (P#) is an optional picklist listing only the priorities (P1, P2, P3...) defined for this account's plan in the Growth Plan section; each row links to the priority it supports. If the plan has no priorities yet, the picklist is empty and the field stays blank. The Growth Plan priorities are not in the current screen or data model, so the Architect confirms where they are stored and adds them if missing.
- Save stores all rows on the Account Plan; a plan with no saved terms shows the empty rows. Next year's plan does not copy values automatically.
- A new object (or fields) stores the trade terms per plan (design left to the Architect); the Account_Plan_User permission set grants access, and users only see records their Account Plan sharing allows.

**Related Elements:** CO_AccountPlanTradeTerm, AC_AccountPlanController, PF_TradeTermTerm, TF_TradeTermCurrent, TF_TradeTermProposed, NF_TradeTermImpact, TF_TradeTermComments, PS_AccountPlanUser, LWC_accountPlanWorkspace, MDF_TradeTermPlan, CO_AccountPlanIncentive, MDF_IncentivePlan, TF_IncentiveScope, TF_IncentiveTrigger, TF_IncentiveTarget, TF_IncentiveValue, NF_IncentiveCost, TF_IncentivePaymentTiming, TF_IncentiveComments

### 12. Account Plan Screen: Account Analysis and Growth on One Screen (2/5)
**Status:** approved

**User Story:** As a sales representative, I want Account Analysis and growth planning on one screen, with a clear status badge and growth tabs by competitor, by segment & brand and by crop & brand, so that I can build the target and see how the account is tracking without switching screens.

**Acceptance Criteria:**
- Account Analysis is ONE screen, top to bottom: (1) Current Status card, (2) Growth Plan priorities (P1, P2...), (3) the growth tabs, (4) Other growth territories and Balance. The Action Plan follows directly below on the same screen. Growth is not a separate screen or tab.
- Current Status card shows Target sales, Growth needed and a status badge with the % and a colour and label. The separate 'Invoiced so far' and 'Estimated / forecast' tiles are no longer shown; their values are used only inside the badge calculation.
- Badge calculation (calculated live, credit notes subtracted): Projected sales = invoiced YTD + approved forecast for the remaining months (if there is no approved forecast, last year's sales of the same months). Projected growth = Projected sales - last year's sales. Planned growth = Target sales - last year's sales. Badge % = Projected growth / Planned growth. If Planned growth is 0 or negative, Badge % = Projected sales / Target sales.
- Badge bands: 100% or more green 'On track'; 75-99% yellow 'Close'; 50-74% orange 'At risk'; under 50% red 'Off track'; grey 'No data'.
- A '?' next to the badge opens a pop-up explaining the calculation and showing Projected sales, Projected growth and Planned growth. These values are not shown as table columns anywhere.
- The source of the 'approved forecast' for the remaining months is confirmed by the Architect before build. The org already has a forecast module (FRC_Forecast__c, FRC_Forecast_Version__c, FRC_Forecast_Detail__c; also ARF_RollingForecasts__c and SMP_Forecast_Request__c); the Architect checks which of them holds the approved forecast per account and period. Until confirmed, the fallback (last year's same months) is used, and the Current Status badge is then marked 'Estimate'.
- Growth Plan priorities (P1, P2...) are maintained in their own section above the growth tabs (existing Account_Plan_Priority__c); the Priority column in every growth table picks from them.
- Growth tabs, in this order: 'By competitor' | 'By segment & brand' | 'By crop & brand'. The chosen tab is saved on the Account Plan (existing Account_Plan__c.Growth_View__c, picklist values updated by the Architect) and reopened next time. Switching tabs never deletes entered data.
- The word 'product' is removed from all tab names, column headings, labels, buttons and messages in the growth area. Rows in 'By segment & brand' are a segment plus a brand (Invoice_Line_Item__c.Product_Category__c and Brand__c), picked by the user from the account's invoice lines; Invoice_Line_Item__c.Product_Name__c is no longer offered.
- Core columns, fixed and always visible. 'By competitor': Competitor, Share of wallet %, % to win, Value to win, How we win, Priority; there is no 'Last year' column and no status badge; the Priority is chosen in the 'Add competitor' pop-up and is not edited inline in the row. 'By segment & brand': Segment + brand, Last year, Planned growth (value or %), How we win, Priority, status badge. 'By crop & brand': Brand, How we win (under a crop group row). 'How we win' is shown on every row of every growth tab. No other columns are shown unless an admin defines them (see admin columns). Estimate is not a column. Group headers: every segment header ('By segment & brand') and crop header ('By crop & brand') has a '?' icon that opens a pop-up with the total for that group: planned growth value and % across all its brands (for example 10% on Custodia = 1% on all fungicides). On a crop header the pop-up sums the Planned growth entered in 'By segment & brand' for the brands shown under that crop and is labelled informational, because a brand can appear under several crops and no growth is stored per crop.
- Status is shown in the Current Status card above the tabs, and per row only where invoices exist: on 'By segment & brand' each row has a status badge (same bands as the Current Status badge) calculated from that segment and brand's invoices. 'By competitor' rows show no status badge at all, not even grey, because invoices carry no competitor.
- 'By crop & brand' works like 'By segment & brand', with the crop as the group: the user opens a crop (picked from the crops defined in the system, Crop__c, e.g. wheat, banana) and picks brands under it from the brands mapped to that crop. Brand is the common key: a brand already added in the 'By segment & brand' tab appears automatically under every crop it is defined for in the system (Product_for_Crop__c). For now this is a visual view of where each brand is used: there is no growth value, growth % or growth split per crop, and no status badge. Every row has a 'How we win' text, saved on the Account Plan (storage design left to the Architect, since it is the only value entered per crop and brand row). Add and Remove with confirmation apply to user-picked rows; automatically shown brands are removed by removing them from the 'By segment & brand' tab. No crop field is added to Invoice_Line_Item__c.
- The brand-crop mapping already exists in the org: Product_for_Crop__c (lookup Crop__c to Crop__c, lookup Product__c to Product_Brand__c, with Active__c). It is reused as is; no new Brand_Crop__c object and no new Crop global value set are created. Account_Plan_Cropping__c (account crop area and potential per plan) is not used for this view. The Architect confirms how the brand text on invoice lines (Invoice_Line_Item__c.Brand__c) is matched to Product_Brand__c.
- Admin-defined extra columns: admins define extra custom fields for the growth rows, per country (Usage Company), each with label, type (Text, Number or Picklist with admin-defined values), order and an active flag, in an admin screen like R&O Admin. Active fields appear as additional columns in the 'By competitor' and 'By segment & brand' tables; reps fill them in; inactive fields are hidden and their values kept. Only admins change the definitions. Design (storage of the values, admin screen) is left to the Architect.
- 'Other growth territories' replaces 'Other growth activities' in the same position and is still counted in the Balance. Button 'Add territory (only new)'. Columns: Territory, How we win, Value to win, Priority. Rows are new territories only (for example 'New region: Bavaria'), not activities; activities are tasks in the Action Plan. Existing Account_Plan_Activity__c is reused and relabelled.
- Balance follows the active tab: 'By competitor' = Growth needed minus (competitor Value to win + other growth territories); 'By segment & brand' = Growth needed minus (total segment & brand Planned growth + other growth territories); the 'By crop & brand' tab shows the 'By segment & brand' balance. The label names the view and shows green at zero.
- 'Achieved so far' and 'Projected growth' are removed everywhere on the screen: columns, row text, total rows and the summary box inside the competitor tab.
- The 'Show sales trends' button is available on demand and opens the pop-up, as defined in 'Account Tab and On-Demand Sales Trends'.
- Add and Remove with confirmation apply to every editable row in the growth tables and territories. The Account_Plan_User permission set grants access to any new object or field and read access to the admin column definitions; Account_Plan_Manager can maintain them; users only see records their sharing allows.

**Related Elements:** CO_Crop, CO_AccountPlanCropBrand, CO_PlanFieldDefinition, MDF_CropBrandPlan, LF_CropBrandCrop, TF_CropBrandBrand, TF_CropBrandHowWeWin, TF_CropBrandUniqueKey, TF_FieldDefCountry, PF_FieldDefArea, PF_FieldDefType, LTAF_FieldDefOptions, NF_FieldDefOrder, CF_FieldDefActive, PS_AccountPlanUser, PS_AccountPlanManager, CO_AccountPlanActivity, PF_GrowthView, CO_ProductBrand, CO_ProductForCrop, CO_FRCForecastDetail, LTAF_CompetingOfferCustomValues, LTAF_PlanProductCustomValues, AC_AccountPlanController, LWC_accountPlanWorkspace, AC_PlanFieldAdminController, LWC_planFieldAdmin, AP_PlanFieldAdmin, CT_PlanFieldAdmin, LF_ProductForCropCrop, LF_ProductForCropBrand, CF_ProductForCropActive, CF_BaseSales, FF_TargetSales, LTAF_FieldDefComments

### 13. Account Plan Screen: Account Tab and On-Demand Sales Trends
**Status:** approved

**User Story:** As a sales representative, I want the Accounts Plan screen as a tab on the Account record page, with Sales Trends available only when I choose to open it, so that I reach the plan from the Account and see trends only when I need them.

**Acceptance Criteria:**
- The accountPlanWorkspace component is added as a tab on the Account record page (Lightning record page for Account, tab label 'Accounts Plan'); it also stays on the Account Plan record page.
- On the Account tab, the plan for the current year opens by default; a year selector lets the user switch to other years' plans of that Account.
- If the Account has no plan for the selected year, the tab shows a 'Create plan' button that creates the Account Plan (Account and Year) and then opens it in the tab.
- The workspace sections are: Who is Who, Account Analysis (with Growth and Action Plan), Risks & Opportunities and Trade Terms. 'Sales Trends' is not a tab or section.
- A 'Show sales trends' button on the screen opens the Sales Trends pop-up (3-year trend, monthly/quarterly toggle, segment filter, Close button); nothing is shown until the user clicks it. This replaces the earlier decision to hide the button.
- The component works with both an Account Id and an Account Plan Id as its record context, and users only see plans their sharing allows; the Account_Plan_User permission set grants the needed access to create plans.
- The 'Preview with sample data' button is a development aid and is not shown to end users in production (confirm with the user).

**Related Elements:** RP_KeyAccountPlans

## Glossary

Account: standard Salesforce customer record. Contact Report (Contact_Report__c): custom object that records a customer visit or interaction; created automatically from Events of the Contact Report Event record type. Contact Report Event: Event record type that triggers creation of a Contact Report. Last visit date: the most recent visit date across an Account's Contact Reports. Billing Latitude / Longitude: standard Account geolocation fields used to plot the map. Geocoding: converting an address into latitude and longitude. Route: an ordered list of Account stops for a salesperson's visits. LWC: Lightning Web Component. Usage Company (Usage_Company__c): field that identifies the country or business unit on Contact Reports and Users.
