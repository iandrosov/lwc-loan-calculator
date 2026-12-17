import { createElement } from 'lwc';
import LwcNaviButton from 'c/lwcNaviButton';
import { getRecord } from 'lightning/uiRecordApi';

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('c-lwc-navi-button', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.restoreAllMocks();
    });

    const create = (props = {}) => {
        const element = createElement('c-lwc-navi-button', { is: LwcNaviButton });
        Object.assign(element, props);
        document.body.appendChild(element);
        return element;
    };

    it('renders a button with default label and title', () => {
        const element = create();
        const button = element.shadowRoot.querySelector('lightning-button');
        expect(button.label).toBe('Mortgage Calculator');
        expect(button.title).toBe('Mortgage Calculator');
    });

    it('uses provided label and title', () => {
        const element = create({ label: 'Open', title: 'Open it' });
        const button = element.shadowRoot.querySelector('lightning-button');
        expect(button.label).toBe('Open');
        expect(button.title).toBe('Open it');
    });

    it('renders the amount', () => {
        const element = create();
        const texts = element.shadowRoot.querySelectorAll('lightning-formatted-text');
        expect(texts[1].value).toBe('200');
    });

    it('passes recordId to the record text', () => {
        const element = create({ recordId: '006000000000001AAA' });
        const texts = element.shadowRoot.querySelectorAll('lightning-formatted-text');
        expect(texts[0].value).toBe('006000000000001AAA');
    });

    it('prevents default and stops propagation on click', () => {
        const element = create({ recordId: '006000000000001AAA' });
        const parentListener = jest.fn();
        document.body.addEventListener('click', parentListener);

        const button = element.shadowRoot.querySelector('lightning-button');
        const click = new CustomEvent('click', { bubbles: true, cancelable: true });
        button.dispatchEvent(click);

        expect(click.defaultPrevented).toBe(true);
        expect(parentListener).not.toHaveBeenCalled();
        document.body.removeEventListener('click', parentListener);
    });

    it('survives wire data and error emissions', async () => {
        const element = create({ recordId: '006000000000001AAA' });
        getRecord.emit({ fields: { Stage: { value: 'Closed' } } });
        await flush();
        getRecord.error();
        await flush();
        expect(element.shadowRoot.querySelector('lightning-button')).not.toBeNull();
    });
});
