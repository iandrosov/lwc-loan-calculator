import { LightningElement, track } from 'lwc';
import fetchData from 'c/lwcMortgage';

const columns = [
    { label: 'Label', fieldName: 'name' },
    { label: 'Amount', fieldName: 'amount', type: 'currency' },
];

const sample_data = [
    {id: 1, name: 'Scheduled P&I payment', amount: 1270.80},
    {id: 2, name: 'Scheduled number of payments', amount: 360},
    {id: 3, name: 'Actual number of payments', amount: 210},
    {id: 4, name: 'Years saved off original loan term', amount: 12.50},
    {id: 5, name: 'Total early payments', amount: 117086.72},
    {id: 6, name: 'Regular Principal', amount: 174913.28},
    {id: 7, name: 'Total interest Paid', amount: 90688.40},
    {id: 8, name: 'Total Payments', amount: 382688.40},
    {id: 9, name: 'Lifetime Interest Savings', amount: 74800.80},
];

export default class LwcLoanSummary extends LightningElement {
    @track data = sample_data;
    @track columns = columns;
    @track rowOffset = 0;
    @track tableLoadingState = true;

    async connectedCallback() {
        this.data = sample_data; //await fetchData({ amountOfRecords: 100 });
        this.tableLoadingState = false;
    }

}