const assert = require('node:assert/strict');
const { getUsedObjectIDs, getWidgetGroup, replaceGroupAttr } = require('../www/js/visUtils');

describe('visUtils group resolution', () => {
    it('ignores stale groupid references and falls back to member lookup', () => {
        const views = {
            main: {
                widgets: {
                    w00001: {
                        groupid: 'g_missing',
                        data: {
                            'visibility-oid': 'groupAttr0',
                            'signals-oid-0': 'groupAttr1',
                            'lc-oid': 'groupAttr2',
                        },
                        style: {},
                    },
                    g00002: {
                        tpl: '_tplGroup',
                        data: {
                            members: ['w00001'],
                            groupAttr0: 'test.0.vis',
                            groupAttr1: 'test.0.sig',
                            groupAttr2: 'test.0.lc',
                        },
                        style: {},
                    },
                },
            },
        };

        assert.equal(getWidgetGroup(views, 'main', 'w00001'), 'g00002');

        const used = getUsedObjectIDs(views, false);
        assert.deepEqual(used.visibility['test.0.vis'], [{ view: 'main', widget: 'w00001' }]);
        assert.deepEqual(used.signals['test.0.sig'], [{ view: 'main', widget: 'w00001', index: 0 }]);
        assert.deepEqual(used.lastChanges['test.0.lc'], [{ view: 'main', widget: 'w00001' }]);
    });

    it('does not throw when a widget references a deleted or non-existent group', () => {
        const views = {
            main: {
                widgets: {
                    w00001: {
                        groupid: 'main',
                        data: {
                            'visibility-oid': 'test.0.vis',
                            'signals-oid-0': 'test.0.sig',
                            'lc-oid': 'test.0.lc',
                        },
                        style: {},
                    },
                },
            },
        };

        assert.equal(getWidgetGroup(views, 'main', 'w00001'), null);

        const used = getUsedObjectIDs(views, false);
        assert.deepEqual(used.visibility['test.0.vis'], [{ view: 'main', widget: 'w00001' }]);
        assert.deepEqual(used.signals['test.0.sig'], [{ view: 'main', widget: 'w00001', index: 0 }]);
        assert.deepEqual(used.lastChanges['test.0.lc'], [{ view: 'main', widget: 'w00001' }]);
    });

    it('does not throw when a group widget has no data object', () => {
        const views = {
            main: {
                widgets: {
                    w00001: {
                        groupid: 'g00001',
                        data: {
                            'visibility-oid': 'groupAttr0',
                            'signals-oid-0': 'groupAttr0',
                            'lc-oid': 'groupAttr0',
                        },
                        style: {},
                    },
                    g00001: {
                        tpl: '_tplGroup',
                    },
                },
            },
        };

        assert.deepEqual(replaceGroupAttr('groupAttr0', undefined), {
            doesMatch: false,
            newString: 'groupAttr0',
        });

        const used = getUsedObjectIDs(views, false);
        assert.deepEqual(used.visibility.groupAttr0, [{ view: 'main', widget: 'w00001' }]);
        assert.deepEqual(used.signals.groupAttr0, [{ view: 'main', widget: 'w00001', index: 0 }]);
        assert.deepEqual(used.lastChanges.groupAttr0, [{ view: 'main', widget: 'w00001' }]);
    });
});
