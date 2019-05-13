import { LightningElement, api, track, wire } from 'lwc';
import { registerListener, unregisterAllListeners } from 'c/pubsub';
import { CurrentPageReference } from 'lightning/navigation';

export default class LwcLoanSummary extends LightningElement {
    @wire(CurrentPageReference) pageRef;
    @track id = '123';
    @track rowOffset = 0;
    // Display values
    @track eventAmount = 0;
    @track paymentPerYear = 0;
    @track actualNumberPayments = 0;
    @track savedOffOrginalLoan = 0;
    @track totalEarlyPayments = 0;
    @track regularPrincipal = 0;
    @track totalInterestPaid = 0;
    @track totalPayments = 0;
    @track lifetimeInterestSavings = 0;
    @track totalEscrowMonthly = 0;
    @track totalMonthlyPaymemt = 0;
    @track displayTest = '';

    @api showTotalEscrow = false;
    @api showTotalEarlyPayments = false;
    @api showTotalPayments = false;
    @api showTotalInterestPaid = false;
    @api showTotalMonthlyPayment = false;

    connectedCallback() {    
        // subscribe to loanSummaryChange event
        registerListener('loanSummaryChange', this.handleLoanSummaryChange, this);
    }

    disconnectedCallback() {
        // unsubscribe from loanSummaryChange event
        unregisterAllListeners(this);
    }

    handleLoanSummaryChange(result) {
        if(result){

           this.eventAmount = result.monthlyPayment;
           //if(this.eventAmount > 0){
              // Set sample values
                this.paymentPerYear = result.loanTermMonth; // Total scheduled payments
                this.actualNumberPayments = result.actualNumberPayments; //120;
                this.savedOffOrginalLoan = (result.loanTermMonth - this.actualNumberPayments) / result.paymentPerYear;
                this.totalEarlyPayments = result.totalEarlyPayments; //117086.72;
                this.totalInterestPaid = result.totalInterestPaid; //90688.40;
                this.totalPayments = result.totalPayments; //382688.40;               
                this.lifetimeInterestSavings = result.lifetimeInterestSavings; //74800.48;
                this.totalEscrowMonthly = result.totalEscrowMonthly;
                this.totalMonthlyPaymemt = result.totalMonthlyPayment;
           //}

        }
    }    

}