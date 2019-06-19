import { LightningElement, wire, api, track } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import { getRecord } from 'lightning/uiRecordApi';

export default class LwcNaviButton extends NavigationMixin(LightningElement) {

    // Flexipage provides recordId and objectApiName

    @api label = "Mortgage Calculator"; // Text to be displayed as the link
    @api title = "Mortgage Calculator"; // Text to be displayed when hovering on the link (optional, will default to label)

    @api type;               // PageReference Type (default of "standard__recordPage" if recordId provided) 
    @api recordId;           // Id of the record
    @api pageName;           // The name of the Page
    @api apiName;            // API Name of Page
    @api objectApiName = 'Opportunity';      // Object type
    @api relationshipApiName // The API Name of Relationship to open
    @api actionName;         // Action to perform when clicked (default of "view" if recordId provided)

    @track url;
    @track record;
    @track error;

    @wire(getRecord, { recordId: '$recordId', fields: ['Opportunity.Amount','Opportunity.Stage'] })
    wiredOpportunity({ error, data }) {
        if (data) {
            this.record = data;
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.record = undefined;
        }
    }
    
    get amount() {
         return "200";//this.record.fields.Amount.value;
    }
    get stage() {
        return this.record.fields.Stage.value;
    }
    
    get includeLoanAmountOptions() {
        return [
            { label: 'Include in Loan Amount', value: 'include' },
        ];
    }

    connectedCallback() {

        // Set defaults...
        if (!this.title) this.title = this.label;
        if (this.recordId) {
            if (!this.type) this.type = "standard__recordPage";
            if (!this.actionName) this.actionName = 'view';
        }
        this.pageName = "/lightning/n/Test_Layout#record="+this.recordId+"&amount=250000";
        this.apiName = "Test_Layout";
        /*
        this.type = "standard__navItemPage";
        // Generate the page reference for NavigationMixin...
        this.navigationLinkRef = {
            type: this.type,
            attributes: {
                recordId: this.recordId,
                pageName: this.pageName,
                apiName: this.apiName,
                //objectApiName: this.objectApiName,
                //relationshipApiName: this.relationshipApiName,
                //actionName: this.actionName
            }
        };
        */
        this.type = "standard__webPage";
        // Generate the page reference for NavigationMixin...
        this.navigationLinkRef = {
            type: this.type,
            attributes: {
                url: this.pageName
            }
        };

        // Set the link's HREF value so the user can click "open in new tab" or copy the link...
        this[NavigationMixin.GenerateUrl](this.navigationLinkRef)
            .then((url) => { this.url = url });

    }

    handleClick(event) {

        // Stop the event's default behavior (don't follow the HREF link) and prevent click bubbling up in the DOM...
        event.preventDefault();
        event.stopPropagation();

        // Navigate as requested...        
        this[NavigationMixin.Navigate](this.navigationLinkRef);

    }

}