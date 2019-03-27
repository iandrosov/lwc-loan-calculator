import { LightningElement, track } from 'lwc';

const columns = [
    { label: 'PMT NO', fieldName: 'id' },
    { label: 'PAYMENT DATE', fieldName: 'pmtdate', type: 'date' },
    { label: 'BEGINNING BALANCE', fieldName: 'beginbalance', type: 'currency' },
    { label: 'SCHEDULED PAYMENT', fieldName: 'schedulepmt', type: 'currency' },
    { label: 'ADDITIONAL PRINCIPAL APPLIED', fieldName: 'principalapplied', type: 'currency' },
    { label: 'PROPERTY TAX', fieldName: 'propertytax', type: 'currency' },
    { label: 'HOMEOWNERS INSURANCE', fieldName: 'homeinsurance', type: 'currency' },
    { label: 'TOTAL PAYMENT', fieldName: 'totalpmt', type: 'currency' },
    { label: 'Monthly Total', fieldName: 'monthlytotal', type: 'currency' },
    { label: 'PRINCIPAL', fieldName: 'principal', type: 'currency' },
    { label: 'INTEREST', fieldName: 'interest', type: 'currency' },
    { label: 'ENDING BALANCE', fieldName: 'endbalance', type: 'currency' },
    { label: 'CUMULATIVE INTEREST', fieldName: 'cumulativeinterest', type: 'currency' },

];

const sample_data = [
    {id: 1, pmtdate: '3/27/19', beginbalance: 292000, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80, monthlytotal: 2913.47, principal: 1041.97, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 2, pmtdate: '3/27/19', beginbalance: 292000, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80, monthlytotal: 2913.47, principal: 1041.97, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 3, pmtdate: '3/27/19', beginbalance: 292000, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80, monthlytotal: 2913.47, principal: 1041.97, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 4, pmtdate: '3/27/19', beginbalance: 292000, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80, monthlytotal: 2913.47, principal: 1041.97, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 5, pmtdate: '3/27/19', beginbalance: 292000, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80, monthlytotal: 2913.47, principal: 1041.97, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 6, pmtdate: '3/27/19', beginbalance: 292000, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80, monthlytotal: 2913.47, principal: 1041.97, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 7, pmtdate: '3/27/19', beginbalance: 292000, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80, monthlytotal: 2913.47, principal: 1041.97, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 8, pmtdate: '3/27/19', beginbalance: 292000, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80, monthlytotal: 2913.47, principal: 1041.97, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 9, pmtdate: '3/27/19', beginbalance: 292000, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80, monthlytotal: 2913.47, principal: 1041.97, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},
    {id: 10, pmtdate: '3/27/19', beginbalance: 292000, schedulepmt: 1270.80, principalapplied: 562.00, propertytax: 723.17, homeinsurance: 32.50, totalpmt: 1832.80, monthlytotal: 2913.47, principal: 1041.97, interest: 790.83, endbalance: 290958.03, cumulativeinterest: 790.83},

];

export default class LwcLoanAmortizationScheduleView extends LightningElement {
    @track data = sample_data;
    @track columns = columns;
    @track rowOffset = 0;
    @track tableLoadingState = true;



}