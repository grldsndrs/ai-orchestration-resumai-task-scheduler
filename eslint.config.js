import js from "@eslint/js";
import tsParser from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";

export default [
    { ignores: ["dist", "node_modules", ".azurite", "playwright-report", "test-results"] },
    js.configs.recommended,
    {
        files: ["**/*.{ts,tsx,js,jsx}"],
        languageOptions: {
            parser: tsParser,
            globals: {
                ...globals.browser,
                ...globals.node,
                Office: "readonly",
                process: "readonly",
                require: "readonly"
            },
        },
        plugins: {
            "@typescript-eslint": tsPlugin,
            "react-hooks": reactHooks,
            "react-refresh": reactRefresh,
        },
        rules: {
            "react-refresh/only-export-components": [
                "warn",
                { allowConstantExport: true },
            ],
            "@typescript-eslint/no-explicit-any": "off",
            "@typescript-eslint/no-unused-vars": "warn",
            "no-unused-vars": "off",
            "no-useless-escape": "warn",
            "no-useless-assignment": "warn",
            "no-empty": "warn",
            "no-extra-boolean-cast": "warn",
            "no-undef": "off",
            "preserve-caught-error": "off",
            "no-case-declarations": "off"
        },
    },
];
