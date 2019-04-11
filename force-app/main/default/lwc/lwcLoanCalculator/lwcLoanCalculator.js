import { LightningElement, wire } from 'lwc';
import { CurrentPageReference } from 'lightning/navigation';
import { calculateAmortizationTable } from 'c/lwcMortgage';
import { registerListener, unregisterAllListeners, fireEvent } from 'c/pubsub';

export default class LwcLoanCalculator extends LightningElement {
    @wire(CurrentPageReference) pageRef;

    connectedCallback() {    
        // subscribe to loanSummaryChange event
        registerListener('loanCalculator', this.handleLoanCalculation, this);
    }

    disconnectedCallback() {
        // unsubscribe from loanSummaryChange event
        unregisterAllListeners(this);
    }

    handleLoanCalculation(calculateResultEvent){
        var load = false;
        var data = calculateAmortizationTable(calculateResultEvent);
        calculateResultEvent.actualNumberPayments = data.actualNumberPayments;
        calculateResultEvent.totalEarlyPayments = data.totalEarlyPayments;
        calculateResultEvent.totalInterestPaid = data.totalInterestPaid;
        calculateResultEvent.totalPayments = data.totalPayments;
        calculateResultEvent.lifetimeInterestSavings = data.interestSavings;

        // Publish event stop load spinner UI decorative view
        fireEvent(this.pageRef, 'loanStopSpinner', load);

        // publish event to other components to disp[lay results summary and escrow
        fireEvent(this.pageRef, 'loanSummaryChange', calculateResultEvent);
        // Publish event with Amortization tabel data for display
        fireEvent(this.pageRef, 'loanAmortizationChange', data.dataResult);
    }
}