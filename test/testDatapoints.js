const assert = require('node:assert/strict');

// Exercise the service state entry point declared by io-package.json.
describe('Datapoint count service', () => {
    const { common, instanceObjects } = require('../io-package.json');
    const parent = instanceObjects.find(object => object._id === 'datapoints');

    function calculate(objects) {
        const service = require(`../${common.serviceStates}`);
        return new Promise((resolve, reject) => {
            service(objects, undefined, 0, undefined, (err, result) => (err ? reject(err) : resolve(result)));
        });
    }

    function assertParent(results) {
        assert.equal(parent?.type, 'channel');
        for (const result of results) {
            assert.equal(result.id.slice(0, result.id.lastIndexOf('.')), `vis.0.${parent._id}`);
        }
    }

    it('uses the channel for the total without projects', async () => {
        const results = await calculate({ readDir: (_id, _name, cb) => cb(null, []) });
        assert.deepEqual(results, [{ id: 'vis.0.datapoints.total', val: 0 }]);
        assertParent(results);
    });

    it('keeps existing project and total IDs and counts under the channel', async () => {
        const project = {
            main: {
                widgets: {
                    w00001: { data: { oid: 'test.0.first' }, style: {} },
                    w00002: { data: { oid: 'test.0.second' }, style: {} },
                },
            },
        };
        const results = await calculate({
            readDir: (_id, _name, cb) => cb(null, [{ file: 'demo', isDir: true }]),
            readFile: (_id, _name, cb) => cb(null, JSON.stringify(project)),
        });
        assert.deepEqual(results, [
            { id: 'vis.0.datapoints.demo', val: 2 },
            { id: 'vis.0.datapoints.total', val: 2 },
        ]);
        assertParent(results);
    });
});
