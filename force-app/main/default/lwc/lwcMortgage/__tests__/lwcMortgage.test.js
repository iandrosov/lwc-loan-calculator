import {
    getTermOptions,
    getLoanTypeOptions,
    calculateFHAMI,
    calculateMonthlyPayment,
    calculateMonthlyInterest,
    calculateMonthlyEndBalance,
    calclatePIPayment,
    calculateDiscountFactor,
    calulateActualPaymentNumber,
    calculatePeriodicInterest,
    calculateAmortizationTable,
    addMonthDate,
    getTodayDate,
    fetchData
} from 'c/lwcMortgage';

describe('c-lwc-mortgage', () => {
    describe('options', () => {
        it('returns loan term options from 15 to 40 years', () => {
            const options = getTermOptions();
            expect(options.map((o) => o.value)).toEqual([15, 20, 25, 30, 35, 40]);
            expect(options[0]).toEqual({ label: '15 years', value: 15 });
        });

        it('returns FHA, VA and Conventional loan types', () => {
            expect(getLoanTypeOptions()).toEqual([
                { label: 'FHA', value: 'FHA' },
                { label: 'VA', value: 'VA' },
                { label: 'Conventional', value: 'Conv' }
            ]);
        });

        it('returns sample data rows', () => {
            expect(fetchData()).toHaveLength(9);
        });
    });

    describe('calculateFHAMI', () => {
        it('multiplies term by monthly MI', () => {
            expect(calculateFHAMI(360, 150)).toBe(54000);
        });
    });

    describe('calculateMonthlyPayment', () => {
        it('computes standard monthly payment', () => {
            expect(calculateMonthlyPayment(200000, 30, 6)).toBeCloseTo(1199.1, 1);
        });

        it.each([
            [0, 30, 6],
            [200000, 0, 6],
            [200000, 30, 0],
            [200000, 30, -1],
            [undefined, 30, 6]
        ])('returns 0 for invalid input (%s, %s, %s)', (p, y, r) => {
            expect(calculateMonthlyPayment(p, y, r)).toBe(0);
        });
    });

    describe('calculateMonthlyInterest', () => {
        it('computes balance * (rate / payments)', () => {
            expect(calculateMonthlyInterest(1000, 0.12, 12)).toBeCloseTo(10, 5);
        });

        it('returns 0 for missing balance, rate or payments', () => {
            expect(calculateMonthlyInterest(0, 0.12, 12)).toBe(0);
            expect(calculateMonthlyInterest(1000, 0, 12)).toBe(0);
            expect(calculateMonthlyInterest(1000, 0.12, 0)).toBe(0);
        });
    });

    describe('calculateMonthlyEndBalance', () => {
        it('subtracts principal from balance', () => {
            expect(calculateMonthlyEndBalance(1000, 300)).toBe(700);
        });

        it('returns 0 when principal is not positive or balance is 0', () => {
            expect(calculateMonthlyEndBalance(1000, 0)).toBe(0);
            expect(calculateMonthlyEndBalance(1000, -5)).toBe(0);
            expect(calculateMonthlyEndBalance(0, 100)).toBe(0);
        });
    });

    describe('calculatePeriodicInterest', () => {
        it('converts annual percent to periodic rate', () => {
            expect(calculatePeriodicInterest(6, 12)).toBeCloseTo(0.005, 10);
        });

        it('returns 0 for missing rate or payments', () => {
            expect(calculatePeriodicInterest(0, 12)).toBe(0);
            expect(calculatePeriodicInterest(6, 0)).toBe(0);
        });
    });

    describe('calculateDiscountFactor', () => {
        it('computes the discount factor', () => {
            expect(calculateDiscountFactor(360, 0.005)).toBeCloseTo(166.7916, 3);
        });

        it('returns 0 for zero rate or zero payments', () => {
            expect(calculateDiscountFactor(360, 0)).toBe(0);
            expect(calculateDiscountFactor(0, 0.005)).toBe(0);
        });
    });

    describe('calclatePIPayment', () => {
        it('divides principal by discount factor', () => {
            const df = calculateDiscountFactor(360, 0.005);
            expect(calclatePIPayment(200000, df)).toBeCloseTo(1199.1, 1);
        });

        it('matches the standard payment formula', () => {
            const df = calculateDiscountFactor(360, calculatePeriodicInterest(6, 12));
            expect(calclatePIPayment(200000, df)).toBeCloseTo(
                calculateMonthlyPayment(200000, 30, 6),
                6
            );
        });

        it('returns 0 for missing principal or discount', () => {
            expect(calclatePIPayment(0, 100)).toBe(0);
            expect(calclatePIPayment(1000, 0)).toBe(0);
        });
    });

    describe('calulateActualPaymentNumber', () => {
        it('returns 1 for annual payments', () => {
            expect(calulateActualPaymentNumber(1, 50)).toBe(1);
        });

        it('returns end balance - 1 otherwise', () => {
            expect(calulateActualPaymentNumber(12, 10)).toBe(9);
        });
    });

    describe('addMonthDate', () => {
        it('adds months to a date', () => {
            expect(addMonthDate('2019-01-15', 1)).toBe('2/15/2019');
            expect(addMonthDate('2019-11-15', 3)).toBe('2/15/2020');
        });

        it('returns the same date when month is 0 or missing', () => {
            expect(addMonthDate('2019-01-15', 0)).toBe('1/15/2019');
            expect(addMonthDate('2019-01-15')).toBe('1/15/2019');
        });
    });

    describe('getTodayDate', () => {
        beforeEach(() => {
            jest.useFakeTimers().setSystemTime(new Date('2024-03-05T12:00:00Z'));
        });
        afterEach(() => {
            jest.useRealTimers();
        });

        it('returns UTC date as YYYY-M-D', () => {
            expect(getTodayDate()).toBe('2024-3-5');
        });
    });

    describe('calculateAmortizationTable', () => {
        const baseInput = () => ({
            repaymentStartDate: '2019-01-15',
            loanAmount: 12000,
            loanTermMonth: 12,
            rateValue: 0,
            paymentPerYear: 12,
            monthlyPayment: 1000,
            additionalPrincipal: 0,
            propertyTax: 1200,
            homeownersInsurance: 600
        });

        it('returns undefined when no input is given', () => {
            expect(calculateAmortizationTable(undefined)).toBeUndefined();
        });

        it('builds one row per payment for a zero-interest loan', () => {
            const result = calculateAmortizationTable(baseInput());
            expect(result.dataResult).toHaveLength(12);
            expect(result.actualNumberPayments).toBe(12);
            expect(result.totalPayments).toBeCloseTo(12000, 2);
            expect(result.totalInterestPaid).toBe(0);
            expect(result.totalEarlyPayments).toBe(0);
            expect(result.startDate).toBe('2019-01-15');

            const first = result.dataResult[0];
            expect(first.id).toBe(1);
            expect(first.pmtdate).toBe('1/15/2019');
            expect(first.beginbalance).toBe(12000);
            expect(first.endbalance).toBe(11000);
            expect(first.propertytax).toBe(100);
            expect(first.homeinsurance).toBe(50);

            const last = result.dataResult[11];
            expect(last.id).toBe(12);
            expect(last.pmtdate).toBe('12/15/2019');
            expect(last.endbalance).toBe(0);
        });

        it('splits payment into interest and principal', () => {
            const input = {
                ...baseInput(),
                loanAmount: 200000,
                loanTermMonth: 360,
                rateValue: 0.06
            };
            const periodic = calculatePeriodicInterest(6, 12);
            input.monthlyPayment = calclatePIPayment(
                input.loanAmount,
                calculateDiscountFactor(360, periodic)
            );

            const result = calculateAmortizationTable(input);
            const first = result.dataResult[0];
            expect(first.interest).toBeCloseTo(1000, 2);
            expect(first.principal).toBeCloseTo(input.monthlyPayment - 1000, 2);
            expect(first.cumulativeinterest).toBeCloseTo(1000, 2);
            expect(result.dataResult[1].beginbalance).toBeCloseTo(first.endbalance, 2);
            expect(result.actualNumberPayments).toBe(360);
            expect(result.totalInterestPaid).toBeCloseTo(231676, -2);
            expect(result.dataResult[359].endbalance).toBeCloseTo(0, 0);
        });

        it('pays off early with additional principal', () => {
            const result = calculateAmortizationTable({
                ...baseInput(),
                additionalPrincipal: 1000
            });
            expect(result.actualNumberPayments).toBe(6);
            expect(result.dataResult).toHaveLength(6);
            expect(result.dataResult[5].endbalance).toBe(0);
            expect(result.totalEarlyPayments).toBeCloseTo(6000, 2);
        });

        it('reports interest savings for early payoff with interest', () => {
            const loanAmount = 100000;
            const monthlyPayment = calclatePIPayment(
                loanAmount,
                calculateDiscountFactor(120, calculatePeriodicInterest(5, 12))
            );
            const withExtra = calculateAmortizationTable({
                ...baseInput(),
                loanAmount,
                loanTermMonth: 120,
                rateValue: 0.05,
                monthlyPayment,
                additionalPrincipal: 500
            });
            expect(withExtra.actualNumberPayments).toBeLessThan(120);
            expect(withExtra.interestSavings).toBeGreaterThan(0);

            const noExtra = calculateAmortizationTable({
                ...baseInput(),
                loanAmount,
                loanTermMonth: 120,
                rateValue: 0.05,
                monthlyPayment,
                additionalPrincipal: 0
            });
            expect(noExtra.actualNumberPayments).toBe(120);
            expect(withExtra.totalInterestPaid).toBeLessThan(noExtra.totalInterestPaid);
        });
    });
});
