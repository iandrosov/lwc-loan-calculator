import { createElement } from 'lwc';
import LwcLoadSpinner from 'c/lwcLoadSpinner';

const flush = () => Promise.resolve();

describe('c-lwc-load-spinner', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    const create = (props = {}) => {
        const element = createElement('c-lwc-load-spinner', { is: LwcLoadSpinner });
        Object.assign(element, props);
        document.body.appendChild(element);
        return element;
    };

    it('defaults to loaded=false and shows placeholder text, no spinner', () => {
        const element = create();
        expect(element.loaded).toBe(false);
        expect(element.shadowRoot.querySelector('lightning-spinner')).toBeNull();
        expect(element.shadowRoot.querySelector('.spinnerHolder').textContent).toContain(
            'Put loaded content here'
        );
    });

    it('shows the spinner when loaded=true', async () => {
        const element = create();
        element.loaded = true;
        await flush();

        const spinner = element.shadowRoot.querySelector('lightning-spinner');
        expect(spinner).not.toBeNull();
        expect(spinner.alternativeText).toBe('Loading');
        expect(element.shadowRoot.querySelector('.spinnerHolder').textContent).not.toContain(
            'Put loaded content here'
        );
    });

    it('exposes percentage', () => {
        expect(create({ percentage: 40 }).percentage).toBe(40);
    });
});
