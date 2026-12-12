import { expect, test } from '@playwright/test';
import { convertYamcsToOpenMctDatum, getValue } from '../../../src/utils.js';

function yamcsFloat(floatValue) {
    return {
        type: 'FLOAT',
        floatValue
    };
}

test('Realtime and archived FLOAT values agree for the same sample', () => {
    const live = convertYamcsToOpenMctDatum({ engValue: yamcsFloat(0.32) });
    const history = convertYamcsToOpenMctDatum({ engValue: yamcsFloat(0.3199999928474426) });

    expect(live.value).toBe(history.value);
    expect(history.value).toBe(0.3199999928474426);
});

test('Adjacent FLOAT values stay distinct and DOUBLE keeps its precision', () => {
    const double = {
        type: 'DOUBLE',
        doubleValue: 0.32
    };
    const values = getValue({
        type: 'ARRAY',
        arrayValue: [yamcsFloat(0.32), yamcsFloat(0.32000002), double]
    });

    expect(values).toEqual([0.3199999928474426, 0.320000022649765, 0.32]);
});

test('Missing and special FLOAT values are not coerced to numbers', () => {
    expect(getValue({ type: 'FLOAT' })).toBeUndefined();
    expect(getValue(yamcsFloat(null))).toBeNull();
    expect(getValue(yamcsFloat('NaN'))).toBe('NaN');
});
