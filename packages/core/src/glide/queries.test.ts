import { describe, expect, it } from "vitest";
import {
	buildFormQuery,
	NOW_UI_FORM_OPERATION_NAME,
	OPTIONAL_DICTIONARY_FIELDS,
} from "./queries";

describe("buildFormQuery", () => {
	it("includes the operation name", () => {
		expect(buildFormQuery()).toContain(`query ${NOW_UI_FORM_OPERATION_NAME}`);
	});

	it("includes all OPTIONAL_DICTIONARY_FIELDS by default", () => {
		const query = buildFormQuery();
		for (const field of OPTIONAL_DICTIONARY_FIELDS) {
			expect(query).toContain(field);
		}
	});

	it("omits a specified optional field when listed in omitFields", () => {
		const query = buildFormQuery(["readOnlyOption"]);
		expect(query).not.toContain("readOnlyOption");
	});

	it("keeps non-omitted optional fields when some are omitted", () => {
		if (OPTIONAL_DICTIONARY_FIELDS.length > 1) {
			const [omit, ...keep] = OPTIONAL_DICTIONARY_FIELDS;
			const query = buildFormQuery([omit]);
			for (const field of keep) {
				expect(query).toContain(field);
			}
		}
	});

	it("produces a query free of all optional fields when all are omitted", () => {
		const query = buildFormQuery([...OPTIONAL_DICTIONARY_FIELDS]);
		for (const field of OPTIONAL_DICTIONARY_FIELDS) {
			expect(query).not.toContain(field);
		}
		expect(query).not.toContain("__OPTIONAL_DICTIONARY_FIELDS__");
	});

	it("produces a stable snapshot", () => {
		expect(buildFormQuery()).toMatchInlineSnapshot(`
			"
			    query nowUiForm(
			        $table: String!
			        $view: String
			        $layoutSysId: String
			        $sysId: String
			        $query: String
			        $encodedRecord: String
			        $parentTable: String
			        $parentRecordSysId: String
			        $expandGlideVars: Boolean
			        $skipRelatedListEval: Boolean
			    ) {
			        GlideLayout_Query {
			            formLayout(
			                table: $table
			                view: $view
			                sysId: $layoutSysId
			                query: $query
			                parentTable: $parentTable
			                parentRecordSysId: $parentRecordSysId
			                expandGlideVars: $expandGlideVars
			                skipRelatedListEval: $skipRelatedListEval
			            ) {
			                baseTable
			                table
			                sysId
			                isValidRecord
			                canReadRecord
			                lastErrorMessage
			                encodedRecord
			                recordMetadata {
			                    modCount
			                }
			                formMessages {
			                    message
			                    level
			                    actions {
			                        label
			                        actionName
			                        meta {
			                            name
			                            value
			                        }
			                    }
			                }
			                fieldMessages {
			                    elementId
			                    fieldMessages {
			                        type
			                        message
			                    }
			                }
			                sectionLayout {
			                    sysId
			                    caption
			                    captionDisplay
			                    rows {
			                        fields
			                    }
			                }
			                recordValues {
			                    name
			                    value
			                    displayValue
			                    valuesList {
			                        value
			                        displayValue
			                    }
			                }
			                fieldStates {
			                    name
			                    mandatory
			                    readonly
			                    hidden
			                }
			                elementsData {
			                    name: elementName
			                    dictionary: dictionaryData {
			                        type: dictionaryType
			                        name
			                        label
			                        fieldHint
			                        canWrite
			                        canRead
			                        canCreate
			                        internalType
			                        isMandatory
			                        sys_readonly: sysReadonly
			                        attributes {
			                            name
			                            value
			                        }
			                        scope
			                        schemaTableName
			                        maxLength
			                        dependentField
			                        dependentTable
			                        readOnlyOption
			                    }
			                    ... on GlideLayout_ChoiceElementType {
			                        choices {
			                            displayValue
			                            value
			                        }
			                        reference
			                        referenceKey
			                    }
			                    ... on GlideLayout_ReferenceElementType {
			                        reference
			                        referenceKey
			                        dependent
			                        dependentOnField
			                    }
			                    ... on GlideLayout_ValueElementType {
			                        maxLength
			                        defaultRows
			                    }
			                }
			            }
			        }
			        GlideDataLookupQuery_Query {
			            dataLookup(table: $table) {
			                fields {
			                    field
			                    definitions {
			                        name
			                        sysId
			                    }
			                }
			            }
			        }

			        GlideUIAction_Query {
			            uiActions(
			                table: $table
			                view: $view
			                sysId: $sysId
			                query: $query
			                encodedRecord: $encodedRecord
			            ) {
			                formButtons {
			                sysId
			                name
			                label
			                order
			                type
			                style
			                hint
			                hasClientScript
			                }
			                formMenuItems {
			                sysId
			                name
			                label
			                order
			                type
			                style
			                hint
			                hasClientScript
			                }
			            }
			        }
			    }
			"
		`);
	});
});
