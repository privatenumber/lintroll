import type { Linter } from 'eslint';
import unicornPlugin from 'eslint-plugin-unicorn';
import { defineConfig } from '../utils/define-config.ts';
import { jsAndTs } from '../utils/globs.ts';

export type Options = {
	allowAbbreviations?: {
		exactWords?: string[];
		substrings?: string[];
	};
};

export const unicorn = (
	option?: Options,
) => {
	// exact-match, case sensitive
	const allowList: Record<string, boolean> = {
		// for-loop index
		i: true,
		j: true,

		// element (e.g. DOM, HTML builder)
		el: true,
	};

	// case insensitive and matches substrings
	const replacements: Record<string, boolean> = {
		args: false,

		// database
		db: false,

		// definition (e.g. ColumnDef, TypeDef)
		def: false,

		dev: false,
		dir: false,
		dist: false,
		docs: false,
		env: false,
		pkg: false,
		temp: false,

		// Vue.js
		prop: false,
		props: false,

		// Common abbreviation (e.g. URLSearchParams)
		params: false,
		ref: false,

		// relative (e.g. relX, relY in coordinate/geometry code)
		rel: false,

		src: false,
		utils: false,
	};

	if (option?.allowAbbreviations) {
		const { allowAbbreviations } = option;
		if (allowAbbreviations.exactWords) {
			for (const word of allowAbbreviations.exactWords) {
				allowList[word] = true;
			}
		}

		if (allowAbbreviations.substrings) {
			for (const word of allowAbbreviations.substrings) {
				replacements[word] = false;
			}
		}
	}

	return defineConfig([
		{
			files: jsAndTs,
			plugins: {
				unicorn: unicornPlugin,
			},
			rules: {
				...unicornPlugin.configs['flat/recommended'].rules,

				// Keep the recommended kebab-case config, but only check filenames
				// so directories can follow other conventions (e.g. PascalCase components)
				'unicorn/filename-case': ['error', {
					case: 'kebabCase',
					checkDirectories: false,
				}],

				// Had some test files where I was creating inline functions within a test
				// Might make sense to enable this and turn this off for test/
				'unicorn/consistent-function-scoping': 'off',

				'unicorn/no-anonymous-default-export': 'off',

				'unicorn/no-array-for-each': 'off',

				/**
				 * For-of + iterators currently requires transpilation:
				 * https://www.typescriptlang.org/tsconfig#downlevelIteration
				 *
				 * Given this cost, it doesn't make sense to use instead of for-loops yet
				 */
				'unicorn/no-for-loop': 'off',

				// Conflicts with eslint-plugin-n/no-deprecated-api
				// https://github.com/eslint-community/eslint-plugin-n/blob/master/docs/rules/no-deprecated-api.md
				'unicorn/no-new-buffer': 'off',

				// Too many cases where 3rd party library expects null
				'unicorn/no-null': 'off',

				// Conflicts with eslint-plugin-n/no-process-exit
				// https://github.com/eslint-community/eslint-plugin-n/blob/master/docs/rules/no-process-exit.md
				'unicorn/no-process-exit': 'off',

				// Autofix rewrites non-DOM getAttribute('data-*') calls (e.g. Playwright
				// Locator#getAttribute()) into invalid .dataset access when not directly awaited
				// https://github.com/sindresorhus/eslint-plugin-unicorn/issues/2307
				'unicorn/dom-node-dataset': 'off',

				// ts-node can't load TypeScript's compliation of export-from
				// https://github.com/privatenumber/esbuild-loader/issues/232#issuecomment-998487005
				// Disable even warnings because of autofix
				'unicorn/prefer-export-from': 'off',

				// No autofix, and the suggested includes() (or a Set) is ~2x slower
				// than an === chain in hot loops
				'unicorn/prefer-includes-over-repeated-comparisons': 'off',

				// https://github.com/sindresorhus/eslint-plugin-unicorn/issues/1273#issuecomment-1069506684
				'unicorn/prefer-json-parse-buffer': 'off',

				'unicorn/prefer-module': 'off',

				'unicorn/prefer-node-protocol': 'off',

				// Good rule and would like warning but no autofix
				// Some low level libraries that compile using babel would prefer to use
				// Array.from
				'unicorn/prefer-spread': 'off',

				'unicorn/prefer-ternary': 'off',

				'unicorn/prefer-top-level-await': 'off',

				// https://github.com/sindresorhus/eslint-plugin-unicorn/blob/898fcb4/docs/rules/prevent-abbreviations.md
				'unicorn/prevent-abbreviations': ['error', {
					allowList,
					replacements,

					/**
					 * Allow "e2e" in filenames like "test-name.e2e.js" (end-to-end tests) or "e2e.test.ts"
					 * Using `ignore` instead of `allowList` or `replacements` because:
					 * - `allowList` only matches exact full identifiers
					 *   (doesn't work for filenames like "e2e.test.ts")
					 * - `replacements` matches substrings in code but not reliably in filenames
					 * - `ignore` uses regex patterns that work for both filenames and code
					 * Pattern matches: *.e2e.* (e.g., foo.e2e.js, bar.e2e.test.ts)
					 */
					ignore: [/\be2e\b/],
				}],

				/**
				 * Too many false positives.
				 *
				 * It changed the formatting of inline snapshots in tests
				 */
				'unicorn/template-indent': 'off',

				// False positives on string properties named 'size' or 'length'
				// https://github.com/sindresorhus/eslint-plugin-unicorn/issues/1266
				'unicorn/explicit-length-check': 'off',

				// Disabled in favor of
				// https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/no-unlimited-disable.html
				'unicorn/no-abusive-eslint-disable': 'off',

				'unicorn/no-array-reverse': 'warn',

				// Disabled: suggests toSorted() which is ES2023
				// Prefer slice().sort() for ES2022 compatibility
				'unicorn/no-array-sort': 'off',
			},
		},
		{
			files: ['**/*.d.ts'],
			rules: {
				'unicorn/prevent-abbreviations': 'off',
			},
		},
	]) as Linter.Config[];
};
