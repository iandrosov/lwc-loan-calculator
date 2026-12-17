import {
    registerListener,
    unregisterListener,
    unregisterAllListeners,
    fireEvent
} from 'c/pubsub';

const pageRef = { type: 'standard__navItemPage', attributes: { apiName: 'Loan' } };
const otherPageRef = { type: 'standard__navItemPage', attributes: { apiName: 'Other' } };

const makeListener = (ref = pageRef) => ({ pageRef: ref });

describe('c-pubsub', () => {
    const owners = [];
    const track = (o) => {
        owners.push(o);
        return o;
    };

    afterEach(() => {
        owners.splice(0).forEach((o) => unregisterAllListeners(o));
    });

    it('throws when listener has no pageRef', () => {
        expect(() => registerListener('evt', jest.fn(), {})).toThrow(/pageRef/);
    });

    it('invokes callback with payload and listener as this', () => {
        const owner = track(makeListener());
        const cb = jest.fn(function () {
            return this;
        });
        registerListener('evt', cb, owner);

        fireEvent(pageRef, 'evt', { a: 1 });

        expect(cb).toHaveBeenCalledTimes(1);
        expect(cb).toHaveBeenCalledWith({ a: 1 });
        expect(cb.mock.contexts[0]).toBe(owner);
    });

    it('does not register the same callback/owner twice', () => {
        const owner = track(makeListener());
        const cb = jest.fn();
        registerListener('evt', cb, owner);
        registerListener('evt', cb, owner);

        fireEvent(pageRef, 'evt', 1);

        expect(cb).toHaveBeenCalledTimes(1);
    });

    it('only notifies listeners on the same page', () => {
        const same = track(makeListener(pageRef));
        const other = track(makeListener(otherPageRef));
        const cbSame = jest.fn();
        const cbOther = jest.fn();
        registerListener('evt', cbSame, same);
        registerListener('evt', cbOther, other);

        fireEvent(pageRef, 'evt', 'x');

        expect(cbSame).toHaveBeenCalledWith('x');
        expect(cbOther).not.toHaveBeenCalled();
    });

    it('does nothing for events without listeners', () => {
        expect(() => fireEvent(pageRef, 'nobody-listens', 1)).not.toThrow();
    });

    it('swallows errors thrown by listeners and continues', () => {
        const a = track(makeListener());
        const b = track(makeListener());
        const bad = jest.fn(() => {
            throw new Error('boom');
        });
        const good = jest.fn();
        registerListener('evt', bad, a);
        registerListener('evt', good, b);

        expect(() => fireEvent(pageRef, 'evt', 1)).not.toThrow();
        expect(good).toHaveBeenCalledTimes(1);
    });

    it('unregisterListener removes one callback only', () => {
        const owner = track(makeListener());
        const cb1 = jest.fn();
        const cb2 = jest.fn();
        registerListener('evt', cb1, owner);
        registerListener('evt', cb2, owner);

        unregisterListener('evt', cb1, owner);
        fireEvent(pageRef, 'evt', 1);

        expect(cb1).not.toHaveBeenCalled();
        expect(cb2).toHaveBeenCalledTimes(1);
    });

    it('unregisterListener is safe for unknown events', () => {
        expect(() => unregisterListener('unknown', jest.fn(), {})).not.toThrow();
    });

    it('unregisterAllListeners removes all callbacks for an owner across events', () => {
        const owner = track(makeListener());
        const keep = track(makeListener());
        const cb1 = jest.fn();
        const cb2 = jest.fn();
        const cbKeep = jest.fn();
        registerListener('e1', cb1, owner);
        registerListener('e2', cb2, owner);
        registerListener('e1', cbKeep, keep);

        unregisterAllListeners(owner);
        fireEvent(pageRef, 'e1', 1);
        fireEvent(pageRef, 'e2', 1);

        expect(cb1).not.toHaveBeenCalled();
        expect(cb2).not.toHaveBeenCalled();
        expect(cbKeep).toHaveBeenCalledTimes(1);
    });
});
