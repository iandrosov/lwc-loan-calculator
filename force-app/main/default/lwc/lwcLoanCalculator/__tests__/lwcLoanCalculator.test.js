import { createElement } from 'lwc';
import LwcLoanCalculator from 'c/lwcLoanCalculator';
import { registerListener, unregisterAllListeners, fireEvent } from 'c/pubsub';

jest.mock(
    'c/pubsub',
    () => ({
        registerListener: jest.fn(),
        unregisterAllListeners: jest.fn(),
        fireEvent: jest.fn()
    }),
    { virtual: true }
);

const input = () => ({
    repaymentStartDate: '2019-01-15',
    loanAmount: 12000,
    loanTermMonth: 12,
    rateValue: 0,
    paymentPerYear: 12,
    monthlyPayment: 1000,
    additionalPrincipal: 0,
    propertyTax: 0,
    homeownersInsurance: 0
});

describe('c-lwc-loan-calculator', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    const create = () => {
        const element = createElement('c-lwc-loan-calculator', { is: LwcLoanCalculator });
        document.body.appendChild(element);
        return element;
    };

    const fire = (payload) => {
        const [, callback, thisArg] = registerListener.mock.calls[0];
        callback.call(thisArg, payload);
    };

    it('subscribes to loanCalculator on connect and unsubscribes on disconnect', () => {
        const element = create();
        expect(registerListener).toHaveBeenCalledWith(
            'loanCalculator',
            expect.any(Function),
            expect.anything()
        );
        document.body.removeChild(element);
        expect(unregisterAllListeners).toHaveBeenCalledTimes(1);
    });

    it('publishes spinner stop, summary and amortization events', () => {
        create();
        const payload = input();
        fire(payload);

        const names = fireEvent.mock.calls.map((c) => c[1]);
        expect(names).toEqual(['loanStopSpinner', 'loanSummaryChange', 'loanAmortizationChange']);
        expect(fireEvent.mock.calls[0][2]).toBe(false);
    });

    it('enriches the summary event with calculated totals', () => {
        create();
        const payload = input();
        fire(payload);

        const summary = fireEvent.mock.calls[1][2];
        expect(summary).toBe(payload);
        expect(summary.actualNumberPayments).toBe(12);
        expect(summary.totalPayments).toBeCloseTo(12000, 2);
        expect(summary.totalInterestPaid).toBe(0);
        expect(summary.totalEarlyPayments).toBe(0);
        expect(summary.lifetimeInterestSavings).toBeCloseTo(0, 2);
    });

    it('publishes the amortization rows', () => {
        create();
        fire(input());

        const rows = fireEvent.mock.calls[2][2];
        expect(rows).toHaveLength(12);
        expect(rows[11].endbalance).toBe(0);
    });
});
