'use strict';

const { defineConfig, globalIgnores } = require( 'eslint/config' );
const wikimedia = require( 'eslint-config-wikimedia/flat' );
const cypress = require( 'eslint-plugin-cypress/flat' );
const chaiFriendly = require( 'eslint-plugin-chai-friendly' );

// Directories with their own config, which other configs don't apply to.
// These were directories with `"root": true` in .eslintrc.json.
const rootDirs = {
	modules: [ 'modules/**' ],
	tests: [ 'tests/qunit/**' ],
};

const commaDangle = {
	files: [ '**/*.js' ],
	rules: {
		'comma-dangle': [ 'error', 'always-multiline' ],
	},
};

const modulesConfig = [
	wikimedia( 'client', 'jquery', 'mediawiki' ),
	{
		rules: {
			'no-jquery/no-global-selector': 'off',
			'no-underscore-dangle': 'off',
			'max-len': 'off',
			'no-jquery/no-class-state': 'warn',
			'no-jquery/no-sizzle': 'warn',
			'no-shadow': 'warn',
		},
	},
	commaDangle,
];

module.exports = defineConfig( [
	globalIgnores( [
		'vendor/',
		'docs/',

		// Language files written automatically by TranslateWiki
		'**/i18n/**/*.json',
		'!**/i18n/**/en.json',
		'!**/i18n/**/qqq.json',
	] ),

	// Gruntfile.js, Cypress tests, etc.
	{
		ignores: Object.values( rootDirs ).flat(),
		extends: [ wikimedia( 'server' ), commaDangle ],
	},
	{
		files: [ 'cypress/**' ],
		extends: [ cypress.configs.recommended, chaiFriendly.configs.recommendedFlat ],
		languageOptions: {
			// Cypress sets 2019, but eslintrc used the server config's 2022
			ecmaVersion: 2022,
			sourceType: 'module',
		},
	},

	// Code which runs in MediaWiki
	{
		files: rootDirs.modules,
		extends: [ modulesConfig ],
	},

	// QUnit tests
	{
		files: rootDirs.tests,
		extends: [ modulesConfig, wikimedia( 'qunit' ) ],
		languageOptions: {
			sourceType: 'commonjs',
		},
		rules: {
			'max-len': 'off',
		},
	},
] );
