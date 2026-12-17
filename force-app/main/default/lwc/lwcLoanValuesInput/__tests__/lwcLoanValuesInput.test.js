import { createElement } from 'lwc';
import LwcLoanValuesInput from 'c/lwcLoanValuesInput';
import { CurrentPageReference } from 'lightning/navigation';
import { fireEvent } from 'c/pubsub';

jest.mock(
    'c/pubsub',
    () => ({
        registerListener: jest.fn(),
        unregisterAllListeners: jest.fn(),
        fireEvent: jest.fn()
    }),
    { virtual: true }
);

const flush = () => Promise.resolve();

const pageRef = {
    type: 'standard__navItemPage',
    attributes: { apiName: 'Loan' },
    state: { fragment: 'rec1' }
};

describe('c-lwc-loan-values-input', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    const create = (props = {}) => {
        const element = createElement('c-lwc-loan-values-input', { is: LwcLoanValuesInput });
        Object.assign(element, props);
        document.body.appendChild(element);
        CurrentPageReference.emit(pageRef);
        return element;
    };

    const inputByLabel = (element, label) =>
        [...element.shadowRoot.querySelectorAll('lightning-input')].find(
            (i) => i.label === label
        );

    const change = async (element, label, value) => {
        const input = inputByLabel(element, label);
        input.value = value;
        input.dispatchEvent(new CustomEvent('change'));
        await flush();
    };

    const calculate = async (element) => {
        const button = [...element.shadowRoot.querySelectorAll('lightning-button')].find(
            (b) => b.label === 'Calculate'
        );
        button.click();
        await flush();
    };

    const published = (name) => fireEvent.mock.calls.find((c) => c[1] === name)[2];

    it('renders required inputs and hides optional ones by default', () => {
        const element = create();
        const labels = [...element.shadowRoot.querySelectorAll('lightning-input')].map(
            (i) => i.label
        );
        expect(labels).toEqual(
            expect.arrayContaining([
                'Loan amount',
                'Interest rate',
                'Loan term (months)',
                'Loan repayment start date',
                'Property Tax (annual)',
                'Homeowners Insurance (annual)'
            ])
        );
        expect(labels).not.toContain('Payments made per year');
        expect(labels).not.toContain('Additional principle applied monthly');
        expect(labels).not.toContain('HOA');
    });

    it('shows optional inputs when flags are set', async () => {
        const element = create({
            showPaymentsPerYear: true,
            showAdditionalPrincipal: true,
            showHOADues: true
        });
        await flush();
        const labels = [...element.shadowRoot.querySelectorAll('lightning-input')].map(
            (i) => i.label
        );
        expect(labels).toEqual(
            expect.arrayContaining([
                'Payments made per year',
                'Additional principle applied monthly',
                'HOA'
            ])
        );
    });

    it('defaults: 360 month term and principal set from page reference', async () => {
        const element = create();
        await flush();
        expect(inputByLabel(element, 'Loan term (months)').value).toBe(360);
        expect(inputByLabel(element, 'Loan amount').value).toBe(230000);
        expect(element.recordId).toBe('"rec1"');
    });

    it('publishes summary and amortization events on Calculate', async () => {
        const element = create();
        await change(element, 'Loan amount', '200000');
        await change(element, 'Interest rate', '6');
        await calculate(element);

        const names = fireEvent.mock.calls.map((c) => c[1]);
        expect(names).toEqual(['loanSummaryChange', 'loanAmortizationChange']);

        const summary = published('loanSummaryChange');
        expect(summary.loanAmount).toBe(200000);
        expect(summary.loanTermMonth).toBe(360);
        expect(summary.rateValue).toBeCloseTo(0.06, 10);
        expect(summary.periodicInterest).toBeCloseTo(0.005, 10);
        expect(summary.monthlyPayment).toBeCloseTo(1199.1, 1);
        expect(summary.actualNumberPayments).toBe(360);
        expect(summary.totalInterestPaid).toBeCloseTo(231676, -2);

        const rows = published('loanAmortizationChange');
        expect(rows).toHaveLength(360);
        expect(rows[0].beginbalance).toBe(200000);
    });

    it('computes monthly escrow from annual tax and insurance', async () => {
        const element = create();
        await change(element, 'Loan amount', '200000');
        await change(element, 'Interest rate', '6');
        await change(element, 'Property Tax (annual)', '3600');
        await change(element, 'Homeowners Insurance (annual)', '1200');
        await calculate(element);

        const summary = published('loanSummaryChange');
        expect(summary.propertyTax).toBe(3600);
        expect(summary.homeownersInsurance).toBe(1200);
        expect(summary.totalEscrowMonthly).toBeCloseTo(400, 5);
        expect(summary.totalMonthlyPayment).toBeCloseTo(summary.monthlyPayment + 400, 5);
    });

    it('shorter term shortens the schedule', async () => {
        const element = create();
        await change(element, 'Loan amount', '12000');
        await change(element, 'Interest rate', '5');
        await change(element, 'Loan term (months)', '24');
        await calculate(element);

        expect(published('loanAmortizationChange')).toHaveLength(24);
        expect(published('loanSummaryChange').loanTermMonth).toBe(24);
    });

    it('additional principal pays the loan off early and records savings', async () => {
        const element = create({ showAdditionalPrincipal: true });
        await flush();
        await change(element, 'Loan amount', '100000');
        await change(element, 'Interest rate', '5');
        await change(element, 'Loan term (months)', '120');
        await change(element, 'Additional principle applied monthly', '500');
        await calculate(element);

        const summary = published('loanSummaryChange');
        expect(summary.actualNumberPayments).toBeLessThan(120);
        expect(summary.totalEarlyPayments).toBeGreaterThan(0);
        expect(summary.lifetimeInterestSavings).toBeGreaterThan(0);
    });

    it('zero rate yields no monthly payment and no interest', async () => {
        const element = create();
        await change(element, 'Loan amount', '12000');
        await change(element, 'Interest rate', '0');
        await calculate(element);

        expect(published('loanSummaryChange').monthlyPayment).toBe(0);
    });

    it('passes the repayment start date into the schedule', async () => {
        const element = create();
        await change(element, 'Loan amount', '12000');
        await change(element, 'Interest rate', '5');
        await change(element, 'Loan term (months)', '12');
        await change(element, 'Loan repayment start date', '2020-03-15');
        await calculate(element);

        const rows = published('loanAmortizationChange');
        expect(rows[0].pmtdate).toBe('3/15/2020');
        expect(rows[11].pmtdate).toBe('2/15/2021');
    });
});
