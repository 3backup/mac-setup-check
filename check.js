// Run with osascript -l JavaScript. No URLs are opened.
ObjC.import('AppKit')
const keys = ['dock', 'http', 'https']

function applicationFor(scheme) {
    const link = $.NSURL.URLWithString(scheme + '://example.invalid/')
    const app = $.NSWorkspace.sharedWorkspace.URLForApplicationToOpenURL(link)
    if (!app || app.isNil()) return null
    const bundle = $.NSBundle.bundleWithURL(app)
    return bundle && !bundle.isNil() ? ObjC.unwrap(bundle.bundleIdentifier) || null : null
}

function current() {
    const prefs = $.NSUserDefaults.alloc.initWithSuiteName('com.apple.dock')
    const value = ObjC.unwrap(prefs.stringForKey('orientation'))
    return {
        dock: ['left', 'bottom', 'right'].includes(value) ? value : null,
        http: applicationFor('http'),
        https: applicationFor('https')
    }
}

function readSnapshot(path) {
    let record
    try {
        const contents = $.NSString.stringWithContentsOfFileEncodingError(
            $(path).stringByStandardizingPath, $.NSUTF8StringEncoding, null)
        record = JSON.parse(ObjC.unwrap(contents))
    } catch (_) {
        throw new Error('Cannot read the snapshot as UTF-8 JSON.')
    }
    function validID(id) {
        return id === null || (typeof id === 'string' && /^[a-zA-Z0-9.-]+$/.test(id))
    }
    if (!record || Object.keys(record).sort().join(',') !== keys.join(',') ||
        !['left', 'bottom', 'right', null].includes(record.dock) ||
        !validID(record.http) || !validID(record.https)) {
        throw new Error('Expected only dock, http and https with valid values or null.')
    }
    return record
}

function compare(expected, observed) {
    const different = []
    const unknown = []
    for (const key of keys) {
        if (expected[key] === null || observed[key] === null) unknown.push(key)
        else if (expected[key] !== observed[key]) different.push(key)
    }
    const status = different.length ? 'different' : unknown.length ? 'unverified' : 'match'
    return {status, different, unknown, expected, observed}
}

function run(args) {
    let result
    if (!args.length) result = current()
    else if (args.length === 2 && args[0] === '--check') {
        result = compare(readSnapshot(args[1]), current())
    } else if (args.length === 3 && args[0] === '--compare') {
        result = compare(readSnapshot(args[1]), readSnapshot(args[2]))
    } else {
        throw new Error('Use no arguments, --check reference.json or --compare first.json second.json.')
    }
    return JSON.stringify(result, null, 2)
}
