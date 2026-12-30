# Mac Setup Check

Check two preferences that are easy to miss on a second Mac. This small, read-only script reports Dock position and the apps macOS would choose for ordinary HTTP and HTTPS links. Compare them against a reference without changing settings, launching a browser or sending requests.

## Try the fictional example

Run in Terminal from the extracted directory on macOS. The script uses the built-in JavaScript runner and AppKit.

```sh
osascript -l JavaScript check.js --compare reference.json second.json
```

Expect `different` for `dock` and `https`. Both examples agree on HTTP. Replace the second filename with `reference.json` to see a match.

## Compare two Macs

On the first Mac, inspect the output before sharing it.

```sh
osascript -l JavaScript check.js
```

To save it, choose a new local filename. This example uses a private temporary file and prints its path.

```sh
snapshot=$(mktemp -t setup-check) && osascript -l JavaScript check.js > "$snapshot" && printf '%s\n' "$snapshot"
```

Transfer just that JSON to your other Mac as `baseline.json` using a method you trust. Run the following in a directory containing the script and baseline.

```sh
osascript -l JavaScript check.js --check baseline.json
```

Review `different` and `unknown` independently. Any known difference sets status to `different`. Missing values alone give `unverified`, even when both are missing. A match requires three known, equal values. Inspect the JSON status for differences. Invalid files or arguments stop the script with an error.

## Limits

The script reads a stored Dock preference. An unset or unrecognized position yields null. It asks [NSWorkspace](https://developer.apple.com/documentation/appkit/nsworkspace/urlforapplication%28toopen%3A%29-7qkzf) about two example URLs. Their handlers are identified by bundle ID. App versions, work profiles, domain-specific routing, visible Dock placement and actual navigation are outside this check.

Keep snapshots local if app identifiers are sensitive. Use small trusted JSON files with unique keys. No settings are imported or changed. Tested on macOS 27.3.

## License

[MIT](LICENSE)
