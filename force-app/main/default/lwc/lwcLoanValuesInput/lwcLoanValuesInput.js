import { LightningElement, api, track, wire } from 'lwc';
import { CurrentPageReference } from 'lightning/navigation';
import { getTermOptions, getLoanTypeOptions, calculateFHAMI, calculateDiscountFactor, calculatePeriodicInterest, getTodayDate, calclatePIPayment, calculateAmortizationTable } from 'c/lwcMortgage';
import { fireEvent } from 'c/pubsub';
import { getRecord } from 'lightning/uiRecordApi';
//import getSingleOpportunity from '@salesforce/apex/OpportunityController.findOpportunity';

const FIELDS = [
    'Opportunity.Name',
    'Opportunity.Amount',
];

export default class LwcLoanValuesInput extends LightningElement {
    @wire(CurrentPageReference) pageRef;
    //@wire(getSingleOpportunity) opportunity;
    @api recordId;

    @wire(getRecord, { recordId: '$recordId', fields: FIELDS })
    opportunity;

    @track loaded = false;
    @track principal = 0.0; //292000.00;
    @track loanTermMonth = 0; //360; // default to 30 year term number
    @track term = 0; //30;
    @track rate = 0; //4.5; //3.25;
    @track paymentPerYear = 12;
    @track repaymentStartDate = getTodayDate(); //"2019-04-01";
    @track loanType = 'FHA';
    @track fhaMI = 150;
    @track additionalPrincipal = 0.0; //500.0;
    @track paymentHOA = 0.0;
    @track propertyTax = 0.0; //8678.0;
    @track homeownersInsurance = 0.0; //390.0;
    @track savedOffOrginalLoan = 0.0;
    @track regularPrincipal = 0.0;
    @track includeValue = [];

    @track testDate;

    @track inputAmount = 0.0;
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

    @track testTotalPayments = 0;
    @track testLifeTimeInterest = 0;
    @track testTotalEarlyPayment = 0;

    termOptions = getTermOptions();
    loanTypeOptions = getLoanTypeOptions();

    @wire(CurrentPageReference)
        setCurrentPageReference(currentPageReference) {
        let queryString = currentPageReference.state;
        //console.log('Query Information ' + JSON.stringify(queryString));
        //console.log('Page Information ' + JSON.stringify(currentPageReference));
        //this.recordId = JSON.stringify(queryString);
        if(queryString){
           let tempData = queryString.fragment;
           if(tempData){ // Test if fragment exists record ID data param
              let paramData = tempData.split('=');
              if(paramData && paramData[1]){ // test the parse of Rec ID
                this.recordId = paramData[1];

                //this.inputAmount = this.opportunity.data.fields.Amount.value;
              }
           }
        }
    }

    get loanAmount() {
        //return this.opportunity.data.fields.Amount.value;
        
        this.inputAmount = this.opportunity.data.fields.Amount.value;
        return this.inputAmount;
    }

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
        this.principal = Number(event.target.value);
        this.totalLoanAmount = this.principal;
    }

    loanTermMonthChange(event){
        this.loanTermMonth = Number(event.target.value);
    }

    // Handle Loan Term change in Years on drop down list NOT USED
    termChange(event) {
        this.term = parseInt(event.target.value, 10);
    }

    rateChange(event) {
        this.rate = Number(event.target.value);
    }

    paymentPerYearChange(event){
        this.paymentPerYear = Number(event.target.value);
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
        this.additionalPrincipal = Number(event.target.value);
    }

    paymentHOAChange(event){
        this.paymentHOA = Number(event.target.value);
    }

    propertyTaxChange(event){
        this.propertyTax = Number(event.target.value);
    }

    homeownersInsuranceChange(event){
        this.homeownersInsurance = Number(event.target.value);
    }

    handleClick() {
        this.loaded = !this.loaded;
    }

    calculateMonthlyPayment() {
        var calculateResultEvent;
        var data;
        var totalMonthlyPayment = 0;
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
        totalMonthlyPayment = this.monthlyPayment + this.totalEscrowMonthly;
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
            totalMonthlyPayment: totalMonthlyPayment,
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
        
    }

}