import { createElement } from 'lwc';
import LwcLoanAmortizationScheduleView from 'c/lwcLoanAmortizationScheduleView';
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

describe('c-lwc-loan-amortization-schedule-view', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    const create = () => {
        const element = createElement('c-lwc-loan-amortization-schedule-view', {
            is: LwcLoanAmortizationScheduleView
        });
        document.body.appendChild(element);
        return element;
    };

    const fire = (payload) => {
        const [, callback, thisArg] = registerListener.mock.calls[0];
        callback.call(thisArg, payload);
    };

    it('subscribes to loanAmortizationChange on connect', () => {
        create();
        expect(registerListener).toHaveBeenCalledWith(
            'loanAmortizationChange',
            expect.any(Function),
            expect.anything()
        );
    });

    it('unsubscribes on disconnect', () => {
        const element = create();
        document.body.removeChild(element);
        expect(unregisterAllListeners).toHaveBeenCalledTimes(1);
    });

    it('renders an empty datatable with the schedule columns', () => {
        const element = create();
        const table = element.shadowRoot.querySelector('lightning-datatable');
        expect(table.data).toEqual([]);
        expect(table.keyField).toBe('id');
        expect(table.columns.map((c) => c.fieldName)).toEqual([
            'id',
            'pmtdate',
            'beginbalance',
            'schedulepmt',
            'principalapplied',
            'propertytax',
            'homeinsurance',
            'totalpmt',
            'principal',
            'interest',
            'endbalance',
            'cumulativeinterest'
        ]);
    });

    it('populates datatable when amortization data is published', async () => {
        const element = create();
        const rows = [
            { id: 1, pmtdate: '1/15/2019', beginbalance: 1000 },
            { id: 2, pmtdate: '2/15/2019', beginbalance: 900 }
        ];
        fire(rows);
        await flush();

        const table = element.shadowRoot.querySelector('lightning-datatable');
        expect(table.data).toHaveLength(2);
        expect(table.data[1].beginbalance).toBe(900);
    });

    it('clears the datatable when published data is empty', async () => {
        const element = create();
        fire([{ id: 1 }]);
        await flush();
        fire(undefined);
        await flush();

        expect(element.shadowRoot.querySelector('lightning-datatable').data).toEqual([]);
    });

    it('handles accordion section toggle', async () => {
        const element = create();
        const accordion = element.shadowRoot.querySelector('lightning-accordion');
        accordion.dispatchEvent(
            new CustomEvent('sectiontoggle', { detail: { openSections: ['A'] } })
        );
        accordion.dispatchEvent(
            new CustomEvent('sectiontoggle', { detail: { openSections: [] } })
        );
        await flush();

        expect(element.shadowRoot.querySelector('lightning-datatable')).not.toBeNull();
    });
});
