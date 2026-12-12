import { writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { parse, serialize } from "parse5";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";

const args = yargs(hideBin(process.argv))
	.command(
		"$0 <file>",
		"order meta tags before inline css style tags in head",
		(yargs) => {
			return yargs
				.positional("file", {
					describe: "the input file to process",
					type: "string",
				})
				.option("out", {
					describe: "output file",
					type: "string",
					alias: "o",
				});
		},
	)
	.help()
	.parse();
readFile(args.file)
	.then((htmlBuf) => htmlBuf.toString("utf8"))
	.then((htmlStr) => {
		const root = parse(htmlStr);
		/** @type {ChildNode[] | undefined} */
		const headChildren = root.childNodes
			.find((n) => n.nodeName === "html")
			?.childNodes.find((n) => n.nodeName === "head")?.childNodes;
		if (!headChildren) {
			throw Error("Did not find head tag or its children");
		}
		headChildren.sort((a, b) => {
			const [aName, bName] = [a.nodeName, b.nodeName];
			if (aName === bName) return 0;
			if (aName === "meta") return -1;
			if (bName === "meta") return 1;
			return aName < bName ? -1 : 1;
		});
		const text = serialize(root);
		writeFileSync(args.out, text);
	});
