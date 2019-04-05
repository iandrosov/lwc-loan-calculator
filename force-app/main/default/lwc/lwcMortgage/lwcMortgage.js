
const getTermOptions = () => {
    return [
        { label: '15 years', value: 15 },
        { label: '20 years', value: 20 },
        { label: '25 years', value: 25 },
        { label: '30 years', value: 30 },
        { label: '35 years', value: 35 },
        { label: '40 years', value: 40 }
    ];
};
/*
const recordMetadata = {
    name: 'name',
    amount: 'currency',
};
*/

const getLoanTypeOptions = () => {
    return [
        {label: 'FHA', value: 'FHA'},
        {label: 'VA', value: 'VA'},
        {label: 'Conventional', value: 'Conv'}
    ];
};

const calculateFHAMI = (loanTermMonth, fhaMI) => {
    const fhamiLoanTerm = loanTermMonth * fhaMI;
    return fhamiLoanTerm;
}
// Basic month payment claculation formula
const calculateMonthlyPayment = (principal, years, rate) => {
    if (principal && years && rate && rate > 0) {
        const monthlyRate = rate / 100 / 12;
        const monthlyPayment =
            (principal * monthlyRate) /
            (1 - Math.pow(1 / (1 + monthlyRate), years * 12));
        return monthlyPayment;
    }
    return 0;
};

// Amount of interest paied on each monthly payment
// BEGIN BALANCE * (interestRate/Paymentperyear)
const calculateMonthlyInterest = (balance, rate, payments) => {
    if (balance && rate && payments > 0) {
        const monthlyInterest = balance * (rate / payments);
        return monthlyInterest;
    }
    return 0;
};

// Add number of given month to a date as a string
const addMonthDate = (datestr, month ) => {
    var resultDate = new Date("2019-01-12");
    var newDate;
    if (datestr && month) {
        newDate = new Date(datestr);
        resultDate = newDate;
        resultDate = resultDate.setMonth(newDate.getMonth() + month);
    }
    return resultDate;
};

// Monthly Ending balance calculation
// IF([@[SCHEDULED PAYMENT]]+[@[ADDITIONAL PRINCIPAL APPLIED]]<=[@[BEGINNING BALANCE]],[@[BEGINNING BALANCE]]-[@PRINCIPAL],0),"")
const calculateMonthlyEndBalance = (balance, principal ) => {
    if (balance &&  principal > 0) {
        const monthlyEndBalance = balance - principal;
        return monthlyEndBalance;
    }
    return 0;
};

// Calculate monthly payment based on discount factor
const calclatePIPayment = (principal, discount) => {
    if(principal && discount > 0){
        const mpayment = principal / discount;
        return mpayment;
    }
    return 0;
}

// Freedom standard Discount Factor formula implementation
// [(1 + i) ^n] - 1} / [i(1 + i)^n]
const calculateDiscountFactor = (numberOfPayments, periodicRate) => {
    if(numberOfPayments && periodicRate > 0){
        const discountFactor = 
            (Math.pow((1 + periodicRate), numberOfPayments) - 1) / (periodicRate * ( Math.pow((1 + periodicRate), numberOfPayments) ));
        return discountFactor;
    }
    return 0;
};
// IF(PaymentsPerYear=1,1,MATCH(0.01,End_Bal,-1)+1)),"")
const calulateActualPaymentNumber = (paymentPerYear, endBalance) => {
    if (paymentPerYear === 1) {
        return 1;
    } 
    return endBalance-1;
};

const calculatePeriodicInterest = (rate, payments) => {
    if(rate && payments > 0){
       const periodicInterest = rate / 100 / payments;
       return periodicInterest;
    }
    return 0;
}

const fetchData = () => {
    return [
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
}

export { getTermOptions, 
    calculateMonthlyPayment, 
    getLoanTypeOptions, 
    calculateFHAMI,
    fetchData,
    calclatePIPayment,
    calulateActualPaymentNumber,
    calculateMonthlyInterest,
    calculatePeriodicInterest, 
    calculateMonthlyEndBalance,
    addMonthDate,
    calculateDiscountFactor };