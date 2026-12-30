const assert = require('node:assert/strict');
require('@iobroker/legacy-testing/tests/testPackageFiles');

describe('Datapoint count object hierarchy', () => {
    it('defines a channel for per-project and total counts', () => {
        const { instanceObjects } = require('../io-package.json');
        const parents = instanceObjects.filter(object => object._id === 'datapoints');
        assert.equal(parents.length, 1, 'Missing or duplicate datapoints channel');
        assert.equal(parents[0].type, 'channel');
    });
});
