import { createElement } from 'lwc';
import LwcLoanSummary from 'c/lwcLoanSummary';
import { registerListener, unregisterAllListeners } from 'c/pubsub';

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

const resultEvent = {
    monthlyPayment: 1199.1,
    loanTermMonth: 360,
    paymentPerYear: 12,
    actualNumberPayments: 240,
    totalEarlyPayments: 5000,
    totalInterestPaid: 90000,
    totalPayments: 290000,
    lifetimeInterestSavings: 20000,
    totalEscrowMonthly: 250,
    totalMonthlyPayment: 1449.1
};

const numbers = (element) =>
    [...element.shadowRoot.querySelectorAll('lightning-formatted-number')].map((n) => n.value);

describe('c-lwc-loan-summary', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    const create = (props = {}) => {
        const element = createElement('c-lwc-loan-summary', { is: LwcLoanSummary });
        Object.assign(element, props);
        document.body.appendChild(element);
        return element;
    };

    const fire = (payload) => {
        const [, callback, thisArg] = registerListener.mock.calls[0];
        callback.call(thisArg, payload);
    };

    it('subscribes to loanSummaryChange on connect', () => {
        create();
        expect(registerListener).toHaveBeenCalledWith(
            'loanSummaryChange',
            expect.any(Function),
            expect.anything()
        );
    });

    it('unsubscribes on disconnect', () => {
        const element = create();
        document.body.removeChild(element);
        expect(unregisterAllListeners).toHaveBeenCalledTimes(1);
    });

    it('renders only mandatory rows by default', () => {
        const element = create();
        // P&I payment, scheduled payments, actual payments, years saved, lifetime savings
        expect(numbers(element)).toHaveLength(5);
    });

    it('updates displayed values from the event', async () => {
        const element = create();
        fire(resultEvent);
        await flush();

        const [payment, scheduled, actual, yearsSaved, savings] = numbers(element);
        expect(payment).toBe(1199.1);
        expect(scheduled).toBe(360);
        expect(actual).toBe(240);
        expect(yearsSaved).toBe(10);
        expect(savings).toBe(20000);
    });

    it('ignores an empty event', async () => {
        const element = create();
        fire(resultEvent);
        fire(undefined);
        await flush();

        expect(numbers(element)[0]).toBe(1199.1);
    });

    it('shows optional rows when flags are enabled', async () => {
        const element = create({
            showTotalEscrow: true,
            showTotalMonthlyPayment: true,
            showTotalEarlyPayments: true,
            showTotalInterestPaid: true,
            showTotalPayments: true
        });
        fire(resultEvent);
        await flush();

        const values = numbers(element);
        expect(values).toHaveLength(10);
        expect(values).toEqual(
            expect.arrayContaining([250, 1449.1, 5000, 90000, 290000])
        );
    });

    it.each([
        ['showTotalEscrow', 250],
        ['showTotalMonthlyPayment', 1449.1],
        ['showTotalEarlyPayments', 5000],
        ['showTotalInterestPaid', 90000],
        ['showTotalPayments', 290000]
    ])('%s toggles its row independently', async (flag, value) => {
        const element = create({ [flag]: true });
        fire(resultEvent);
        await flush();

        const values = numbers(element);
        expect(values).toHaveLength(6);
        expect(values).toContain(value);
    });
});
