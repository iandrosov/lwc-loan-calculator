import { LightningElement, track } from 'lwc';
import { getTermOptions, calculateMonthlyPayment, getLoanTypeOptions, calculateFHAMI } from 'c/lwcMortgage';

export default class LwcLoanValuesInput extends LightningElement {
    @track principal = 200000;
    @track loanTermMonth = 360;
    @track term = 30;
    @track rate = 4;
    @track paymentPerYear = 12;
    @track repaymentStartDate = "2017-09-07";
    @track loanType = 'FHA';
    @track fhaMI = 150;
    @track additionalPrincipal = 0.0;
    @track paymentHOA = 0.0;
    @track propertyTax = 0.0;
    @track homeownersInsurance = 0.0;
    @track includeValue = [];

    // Read only values
    @track monthlyPayment = '';
    @track loanTermFHAMI = '';
    @track totalLoanAmount = '';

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

    calculateMonthlyPayment() {
        this.monthlyPayment = calculateMonthlyPayment(
            this.principal,
            this.term,
            this.rate
        );
    }
}