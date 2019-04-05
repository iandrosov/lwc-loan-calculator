import { LightningElement, track, wire } from 'lwc';
import { registerListener, unregisterAllListeners } from 'c/pubsub';
import { calculateMonthlyInterest, calculateMonthlyEndBalance } from 'c/lwcMortgage';
import { CurrentPageReference } from 'lightning/navigation';

const columns = [
    { label: 'PMT NO', fieldName: 'id' },
    { label: 'PAYMENT DATE', fieldName: 'pmtdate', type: 'date' },
    { label: 'BEGINNING BALANCE', fieldName: 'beginbalance', type: 'currency' },
    { label: 'SCHEDULED PAYMENT', fieldName: 'schedulepmt', type: 'currency' },
    { label: 'ADDITIONAL PRINCIPAL APPLIED', fieldName: 'principalapplied', type: 'currency' },
    { label: 'PROPERTY TAX', fieldName: 'propertytax', type: 'currency' },
    { label: 'HOMEOWNERS INSURANCE', fieldName: 'homeinsurance', type: 'currency' },
    { label: 'TOTAL PAYMENT', fieldName: 'totalpmt', type: 'currency' },
    { label: 'PRINCIPAL', fieldName: 'principal', type: 'currency' },
    { label: 'INTEREST', fieldName: 'interest', type: 'currency' },
    { label: 'ENDING BALANCE', fieldName: 'endbalance', type: 'currency' },
    { label: 'CUMULATIVE INTEREST', fieldName: 'cumulativeinterest', type: 'currency' },

];

const sample_data = [
    {id: 1, pmtdate: '3/27/19', beginbalance: 292000, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80, principal: 1041.97, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 2, pmtdate: '4/27/19', beginbalance: 290958, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1044.79, interest: 790.83, endbalance: 289913.84, cumulativeinterest: 1578.84},
    {id: 3, pmtdate: '5/27/19', beginbalance: 289913, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1047.62, interest: 790.83, endbalance: 288865.62, cumulativeinterest: 2364.03},
    {id: 4, pmtdate: '6/27/19', beginbalance: 288865, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1050.46, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 5, pmtdate: '7/27/19', beginbalance: 287815, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1053.30, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 6, pmtdate: '8/27/19', beginbalance: 286715, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1056.16, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 7, pmtdate: '9/27/19', beginbalance: 285705, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1059.02, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 8, pmtdate: '10/27/19', beginbalance: 284646, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1061.88, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 9, pmtdate: '11/27/19', beginbalance: 283584, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1064.76, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 10, pmtdate: '12/27/19', beginbalance: 282520, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1067.64, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 11, pmtdate: '1/27/20', beginbalance: 281073, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1067.64, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 12, pmtdate: '2/27/20', beginbalance: 280063, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1067.64, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 13, pmtdate: '3/27/20', beginbalance: 279051, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1067.64, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 14, pmtdate: '4/27/20', beginbalance: 278036, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1067.64, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 15, pmtdate: '5/27/20', beginbalance: 277018, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1067.64, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 16, pmtdate: '6/27/20', beginbalance: 275997, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1067.64, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 17, pmtdate: '7/27/20', beginbalance: 274974, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1067.64, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 18, pmtdate: '8/27/20', beginbalance: 273948, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80,  principal: 1067.64, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},

];

export default class LwcLoanAmortizationScheduleView extends LightningElement {
    @wire(CurrentPageReference) pageRef;
    @track data = []; // = sample_data;
    @track columns = columns;
    @track rowOffset = 0;
    @track tableLoadingState = true;

    @track activeSections = [];
    @track activeSectionsMessage = '';

    @track testValue = 0;
    @track testDate;

    handleSectionToggle(event) {
        const openSections = event.detail.openSections;

        if (openSections.length === 0) {
            this.activeSectionsMessage = 'All sections are closed';
        } else {
            this.activeSectionsMessage =
                'Open sections: ' + openSections.join(', ');
        }
    }
    
    connectedCallback() {    
        // subscribe to loanSummaryChange event
        registerListener('loanSummaryChange', this.handleLoanSummaryChange, this);
    }

    disconnectedCallback() {
        // unsubscribe from loanSummaryChange event
        unregisterAllListeners(this);
    }

    handleLoanSummaryChange(result) {
        var count = 0;  
        var propertyTax = 0.0;
        var homeownersInsurance = 0.0;
        var totalPayment = 0.0;
        var monthLoanBalance = 0.0;
        var displayLoanBalance = 0.0;
        var monthInterest = 0.0;
        var monthPrincipal = 0.0;
        var monthEndBalance = 0.0;
        var cumulativeInterest = 0.0;

        var tempDate = new Date(2019, 1, 12);
        var key;
        var propValue;
        if(result){
            this.data = new Array();
            //this.data = sample_data;
            this.testValue = result.loanTermMonth;
            this.testDate = result.repaymentStartDate;
            monthLoanBalance = result.loanAmount;
            displayLoanBalance = result.loanAmount;
            //console.log('Event Data: '+result);
            totalPayment = result.monthlyPayment + result.additionalPrincipal;
            propertyTax = result.propertyTax / result.paymentPerYear;
            homeownersInsurance = result.homeownersInsurance / result.paymentPerYear;
            console.log('Prop Tax: '+propertyTax+' INsur:'+homeownersInsurance);

            for (key in result) {
                if (Object.prototype.hasOwnProperty.call(result, key)) {
                    propValue = result[key];
            
                    console.log(key +' = '+propValue);
                }
            }

            for (count = 0; count < result.loanTermMonth; count++ ) {
            //for (count = 0; count < 4; count++ ) {    
                   //let pmtDate = result.repaymentStartDate.getMonth()+count;
                   //this.testDate = pmtDate;
                   //tempDate = tempDate.setMonth(this.testDate.getMonth() + count);

                    // Loan balance to display
                    displayLoanBalance = monthLoanBalance;
                    monthInterest = calculateMonthlyInterest(monthLoanBalance,result.rateValue,result.paymentPerYear);
                    cumulativeInterest += monthInterest;
                    monthPrincipal = totalPayment - monthInterest;
                    if(monthLoanBalance > monthPrincipal){
                        monthEndBalance = calculateMonthlyEndBalance(monthLoanBalance, monthPrincipal );
                        monthLoanBalance = monthLoanBalance - monthPrincipal;
                    }else{
                        monthEndBalance = 0.0;
                    }
                    let o = {id: count + 1,
                                  pmtdate: this.testDate, // TODO FID WAY TO Date calclulate JS
                                  beginbalance: displayLoanBalance, 
                                  schedulepmt: result.monthlyPayment, 
                                  principalapplied: result.additionalPrincipal, 
                                  propertytax: propertyTax, 
                                  homeinsurance: homeownersInsurance, 
                                  totalpmt: totalPayment, 
                                  principal: monthPrincipal, 
                                  interest: monthInterest, 
                                  endbalance: monthEndBalance, 
                                  cumulativeinterest: cumulativeInterest,
                                };
                                /** 
                                for (key in o) {
                                    if (Object.prototype.hasOwnProperty.call(o, key)) {
                                        propValue = o[key];
                                
                                        console.log('LOOP : '+key +' = '+propValue);
                                    }
                                }
                                **/
                    this.data.push(o);
                    // Stop Loop if Balance = 0 Pay off
                    if(monthEndBalance === 0){
                        count = result.loanTermMonth+1;
                    }
              }
                
        }
        
    }    
}