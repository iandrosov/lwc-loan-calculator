import { LightningElement, api, track, wire } from 'lwc';
import { CurrentPageReference } from 'lightning/navigation';
import { getTermOptions, getLoanTypeOptions, calculateFHAMI, calculateDiscountFactor, calculatePeriodicInterest, calclatePIPayment, calculateAmortizationTable } from 'c/lwcMortgage';
import { registerListener, unregisterAllListeners, fireEvent } from 'c/pubsub';

export default class LwcLoanValuesInput extends LightningElement {
    @wire(CurrentPageReference) pageRef;

    @track loaded = false;
    @track principal = 292000.00;
    @track loanTermMonth = 360; // default to 30 year term number
    @track term = 30;
    @track rate = 3.25;
    @track paymentPerYear = 12;
    @track repaymentStartDate = "2019-03-27";
    @track loanType = 'FHA';
    @track fhaMI = 150;
    @track additionalPrincipal = 500.0;
    @track paymentHOA = 0.0;
    @track propertyTax = 890.0;
    @track homeownersInsurance = 1200.0;
    @track savedOffOrginalLoan = 0.0;
    @track regularPrincipal = 0.0;
    @track includeValue = [];


    // Read only values
    @track monthlyPayment = '';
    @track loanTermFHAMI = '';
    @track totalLoanAmount = '';
    @track totalEscrowMonthly = '';

    // Display flags controll options to show input fields
    @api showHOADues = false;
    @api showAdditionalPrincipal = false;
    @api showPaymentsPerYear = false;

    // Calculated Values - hiddden
    // Periodic interest is calculated = Interest Rate/number of payments per year (rate/paymentPerYear)
    @track periodicInterest = 0.0;
    @track discountFactor = 0.0;
    @track lifetimeInterestSavings = 0.0;

    termOptions = getTermOptions();
    loanTypeOptions = getLoanTypeOptions();

    get includeLoanAmountOptions() {
        return [
            { label: 'Include in Loan Amount', value: 'include' },
        ];
    }

    includeLoanAmountChange(event){
        this.includeValue = event.detail.value;
        // Calculate Total Loan Amount
        this.totalLoanAmount = this.principal;
        if(this.loanType === 'FHA'){
            if(this.includeValue[0] === 'include'){
                this.totalLoanAmount = this.principal + this.loanTermFHAMI;
            }
        }
    }

    principalChange(event) {
        this.principal = event.target.value;
        this.totalLoanAmount = this.principal;
    }

    loanTermMonthChange(event){
        this.loanTermMonth = event.target.value;
    }

    // Handle Loan Term change in Years on drop down list NOT USED
    termChange(event) {
        this.term = parseInt(event.target.value, 10);
    }

    rateChange(event) {
        this.rate = event.target.value;
    }

    paymentPerYearChange(event){
        this.paymentPerYear = event.target.value;
    }

    repaymentStartDateChange(event){
        this.repaymentStartDate = event.target.value;
    }

    loanTypeChange(event){
        this.loanType = event.target.value;
    }

    fhaMIMonthChange(event){
        this.fhaMI = event.target.value;
        // Calculate FHA MI Loan Term value
        this.loanTermFHAMI = calculateFHAMI(this.loanTermMonth, this.fhaMI);
    }

    additionalPrincipalChange(event){
        this.additionalPrincipal = event.target.value;
    }

    paymentHOAChange(event){
        this.paymentHOA = event.target.value;
    }

    propertyTaxChange(event){
        this.propertyTax = event.target.value;
    }

    homeownersInsuranceChange(event){
        this.homeownersInsurance = event.target.value;
    }

    handleClick() {
        this.loaded = !this.loaded;
    }

    calculateMonthlyPayment() {
        var calculateResultEvent;
        var data;

        var actualNumberPayments = 0;
        var totalEarlyPayments = 0.0;
        var totalInterestPaid = 0.0;            
        var totalPayments = 0.0;    
    
        // Standard formula calculation not using discount factor
        // this.monthlyPayment = calculateMonthlyPayment(
        //    this.principal,
        //    this.term,
        //    this.rate
        //);

        this.periodicInterest = calculatePeriodicInterest(this.rate, this.paymentPerYear);
        this.discountFactor = calculateDiscountFactor(this.loanTermMonth,this.periodicInterest);
        this.monthlyPayment = calclatePIPayment(this.principal, this.discountFactor);
        this.totalEscrowMonthly = (this.propertyTax / this.paymentPerYear) + (this.homeownersInsurance / this.paymentPerYear);
 
        // assemble event data
        calculateResultEvent = {
            loanAmount: this.principal,
            loanTermMonth: this.loanTermMonth,
            rateValue: this.rate / 100,
            periodicInterest: this.periodicInterest,
            discountFactor: this.discountFactor,
            monthlyPayment: this.monthlyPayment,
            paymentPerYear: this.paymentPerYear,
            repaymentStartDate: this.repaymentStartDate,
            savedOffOrginalLoan: this.savedOffOrginalLoan,
            regularPrincipal: this.regularPrincipal,
            lifetimeInterestSavings: this.lifetimeInterestSavings,
            propertyTax: this.propertyTax,
            additionalPrincipal: this.additionalPrincipal,
            homeownersInsurance: this.homeownersInsurance,
            totalEscrowMonthly: this.totalEscrowMonthly,
            actualNumberPayments: actualNumberPayments,
            totalEarlyPayments: totalEarlyPayments,
            totalInterestPaid: totalInterestPaid,            
            totalPayments: totalPayments,
        }; 
        
        data = calculateAmortizationTable(calculateResultEvent);
        calculateResultEvent.actualNumberPayments = data.actualNumberPayments;
        calculateResultEvent.totalEarlyPayments = data.totalEarlyPayments;
        calculateResultEvent.totalInterestPaid = data.totalInterestPaid;
        calculateResultEvent.totalPayments = data.totalPayments;
        calculateResultEvent.lifetimeInterestSavings = data.interestSavings;
 
        // publish event to other components to disp[lay results summary and escrow
        fireEvent(this.pageRef, 'loanSummaryChange', calculateResultEvent);
        // Publish event with Amortization tabel data for display
        fireEvent(this.pageRef, 'loanAmortizationChange', data.dataResult);
        
        // publish event to Start
        //fireEvent(this.pageRef, 'loanCalculator', calculateResultEvent);

    }

    connectedCallback() {    
        // subscribe to loanSummaryChange event
        registerListener('loanStopSpinner', this.handleStopSpinner, this);
    }

    disconnectedCallback() {
        // unsubscribe from loanSummaryChange event
        unregisterAllListeners(this);
    }

    handleStopSpinner() {
        this.loaded = !this.loaded;
    }
}