import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    'acl-claim-amount-write': {
                        table: 'sys_security_acl'
                        id: '9b1f18a8360441a6b512f07be1c62541'
                    }
                    'acl-claim-create': {
                        table: 'sys_security_acl'
                        id: '78b3b248cf334ea2a9a95e1c2b2351a6'
                    }
                    'acl-claim-delete': {
                        table: 'sys_security_acl'
                        id: '2098ebeefcd1488da47999b40ed41007'
                    }
                    'acl-claim-read': {
                        table: 'sys_security_acl'
                        id: 'e58796064e744357bf27d274b2be444c'
                    }
                    'acl-claim-write': {
                        table: 'sys_security_acl'
                        id: '0a075c3f5b8e47479e86241abedc89b7'
                    }
                    bom_json: {
                        table: 'sys_module'
                        id: '45c2f00259694cc4b94e2bf778f9c272'
                    }
                    'br-async-stamp': {
                        table: 'sys_script'
                        id: '8b90092f937f49e2b8be0ba39c9bd005'
                    }
                    'br-block-delete': {
                        table: 'sys_script'
                        id: 'db1fa7de714a47c48b78dbf3d3e8c287'
                    }
                    'br-block-update': {
                        table: 'sys_script'
                        id: 'a2c53ae92da24d1fabc71828874baa2d'
                    }
                    'br-derive-reimbursable': {
                        table: 'sys_script'
                        id: '9eb6974f15604547a118879d0027b77e'
                    }
                    'br-field-error': {
                        table: 'sys_script'
                        id: '63aaa0952f174ea986cffde3168728cf'
                    }
                    'br-query-filter': {
                        table: 'sys_script'
                        id: '6ceca01e7a0a42348a82520643fb844a'
                    }
                    'br-rewrite': {
                        table: 'sys_script'
                        id: '0ed5b4f894d74dbcbf14953ee6a26900'
                    }
                    'br-session-message': {
                        table: 'sys_script'
                        id: 'e1ddc65de1a24cf490ed711392057451'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: 'd8055d9774ac45eda02efa0cb3c2b53d'
                    }
                    'seed-async': {
                        table: 'x_1234_expense_claim'
                        id: 'd4bb01214f6f439ab687aad2308bbb5e'
                    }
                    'seed-block': {
                        table: 'x_1234_expense_claim'
                        id: 'c5e3aa01137c47d9a32ca8503581a21b'
                    }
                    'seed-field-error': {
                        table: 'x_1234_expense_claim'
                        id: '1ab3868e8f4b4f72946f2f73eec98a78'
                    }
                    'seed-hidden': {
                        table: 'x_1234_expense_claim'
                        id: '269f9316455e44b58886cf32b87b79b3'
                    }
                    'seed-nodelete': {
                        table: 'x_1234_expense_claim'
                        id: 'd541f64726f64cfca95bf35b2894b1f3'
                    }
                    'seed-ordinary': {
                        table: 'x_1234_expense_claim'
                        id: '0eb9e5448a2242fbbfe5677cba5871fc'
                    }
                    'seed-rewrite': {
                        table: 'x_1234_expense_claim'
                        id: 'b517cb398c5b4460908e68a485b2b661'
                    }
                    'seed-session-message': {
                        table: 'x_1234_expense_claim'
                        id: 'd59bf2e3f4f5457d9ac50aef23abff20'
                    }
                    'src_server_business-rules_claim-rules_ts': {
                        table: 'sys_module'
                        id: '2040a83934d1484cb28a4193ad9be19e'
                    }
                }
                composite: [
                    {
                        table: 'sys_dictionary'
                        id: '03101aa2f04b4baaa681f4125c9ff858'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'employee'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '040687ae4c9047e9a6ea8448f2b69141'
                        key: {
                            sys_security_acl: '2098ebeefcd1488da47999b40ed41007'
                            sys_user_role: {
                                id: '9ad55b73c975406e8e00205ea3979d60'
                                key: {
                                    name: 'x_1234_expense.reviewer'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '07eed7d85aea4df988a28ee4d0ea3f63'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'justification'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '0d51ccbdd93f4b289eda293b7bd7e73d'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'category'
                            value: 'lodging'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '0d5deacf2713460eae70feffcd8de406'
                        key: {
                            name: 'x_1234_expense/vendor-react-dom--c0c01dd7'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '0e31cdce39b241f08f5fd2be2c08acdf'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'reimbursable'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '15828a7ef461493baf1240f54116825d'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'status'
                            value: 'submitted'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '1b433ffb8ba84b909a81d27aa72940c9'
                        key: {
                            application_file: '801a7b44a59941f1bfb3c23311d81139'
                            source_artifact: '8f0aa59cb4674b71a0e32220760c8187'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '1ec3ac6fe11d4649a688112266364fa1'
                        key: {
                            application_file: 'fe7e699100714ce29477fe5d4aea7491'
                            source_artifact: '8f0aa59cb4674b71a0e32220760c8187'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '2b5ea915decb437aa16dc8b768001b1f'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'status'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '2ef0cd4467594f0facdd210f776e380b'
                        key: {
                            name: 'x_1234_expense/vendor-lodash--3b5a3103'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '2f289e8c0da0462d882dd277efb0267c'
                        key: {
                            name: 'x_1234_expense_claim'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '3944d3e7ffe743b9a52482acd31eea2e'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'submitted_at'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '3ee990d713a946b69206b803e0bb2fcc'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '42678b60d12c42b28933594ffffcbd53'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'review_notes'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '44f4974a31174fd391d2c6f1ab7a7b0d'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'spent_on'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '4b187171f9ee4c27b31ff4b73416f1f1'
                        key: {
                            name: 'x_1234_expense/vendor-@radix-ui-react-icons--043c9382'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '4e8181e0d98e4ca4b33a133890d823ac'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'receipt_url'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '52c34692cc2f42d3afb9c05907e109e0'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'amount'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '53a2c6b3a60a418da1ae5750aa107756'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'status'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '5481e78b8f07400d9f2ee4885bb0fcb9'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'justification'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '58f8d518ce4b4d5cb50ae54223549473'
                        key: {
                            name: 'x_1234_expense/index.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '5c331d829dd14c93a92b98c9cf4d6c7f'
                        key: {
                            application_file: '7442c35788ab4513b7db281874113026'
                            source_artifact: '8f0aa59cb4674b71a0e32220760c8187'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '68d4b64da2fa4c4bb7210ea6f1bb8f42'
                        deleted: true
                        key: {
                            sys_security_acl: '9b1f18a8360441a6b512f07be1c62541'
                            sys_user_role: {
                                id: '9ad55b73c975406e8e00205ea3979d60'
                                key: {
                                    name: 'x_1234_expense.reviewer'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '6baadf45ac364f07a9f0a27f4aa55a34'
                        deleted: true
                        key: {
                            sys_security_acl: '0a075c3f5b8e47479e86241abedc89b7'
                            sys_user_role: {
                                id: '9ad55b73c975406e8e00205ea3979d60'
                                key: {
                                    name: 'x_1234_expense.reviewer'
                                }
                            }
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '734d6b0d9ccd4d26bb7a5945b9d091ce'
                        key: {
                            application_file: 'aec96dfd030c48bea38659af8045171b'
                            source_artifact: '8f0aa59cb4674b71a0e32220760c8187'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '7442c35788ab4513b7db281874113026'
                        key: {
                            name: 'x_1234_expense/vendor-react-dom--c0c01dd7.js.map'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '78b83ecb180e4699a4db0f0e01f95702'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'category'
                            value: 'meals'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '801a7b44a59941f1bfb3c23311d81139'
                        key: {
                            name: 'x_1234_expense/main'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '8a703a2e897a46a6937f2e756bd5a789'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'category'
                            value: 'travel'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '8ad7f6472b2142de937b0f05ad49b359'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'receipt_url'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '8b0a025bd1dc421698695bffdc22871b'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'amount'
                        }
                    },
                    {
                        table: 'sys_number'
                        id: '8d7e94d2f2e046c4a5c36f8fba918b0b'
                        key: {
                            category: 'x_1234_expense_claim'
                            prefix: 'EXP'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: '8e8908a78d7047759eb9357bc6146980'
                        key: {
                            name: 'x_1234_expense_claim'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact'
                        id: '8f0aa59cb4674b71a0e32220760c8187'
                        key: {
                            name: 'x_1234_expense_claims.do - BYOUI Files'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '8f6ba6e8c7b3400ea9a7e695fdd68007'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'status'
                            value: 'draft'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '8fc13bd4aef44ed2b9753f2597603d61'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'approved'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '9547b49e76e249fd8168ca2f78ad660b'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'status'
                            value: 'rejected'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '9580993ee7ba4d50ace4bb5bbd063e3f'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'reimbursable'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '95f765d83de14122b638ecbd0857d455'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'review_notes'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '987a017cb1da461eba041b3d3a5ef087'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'status'
                        }
                    },
                    {
                        table: 'sys_user_role'
                        id: '9ad55b73c975406e8e00205ea3979d60'
                        key: {
                            name: 'x_1234_expense.reviewer'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'a1dce0036f134a40a562728123dae22f'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'submitted_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a319de8ea7054d088b23528a8cfd93d2'
                        key: {
                            application_file: 'dfb0479e2627464092cdee2a030d23ce'
                            source_artifact: '8f0aa59cb4674b71a0e32220760c8187'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'a41a5ecc3eaf4f7fb3f0a5d0c03d6bc4'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'category'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a4b4b64aa4b044a6bf022ddd48f7b991'
                        key: {
                            application_file: '0d5deacf2713460eae70feffcd8de406'
                            source_artifact: '8f0aa59cb4674b71a0e32220760c8187'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'ab2a9310c390418c97481c1928938118'
                        key: {
                            application_file: '2ef0cd4467594f0facdd210f776e380b'
                            source_artifact: '8f0aa59cb4674b71a0e32220760c8187'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'ae5b35d6d73046ad9b539861049e03b7'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'number'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'aec96dfd030c48bea38659af8045171b'
                        key: {
                            name: 'x_1234_expense/main.js.map'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: 'b3006ed826484b0ea3f54f2ef22b26f6'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'category'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'b9a59396cc47424f95bdf0d1e6bdb2e2'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'bcd333edddac468ca7f76c1fd46b5773'
                        key: {
                            application_file: '4b187171f9ee4c27b31ff4b73416f1f1'
                            source_artifact: '8f0aa59cb4674b71a0e32220760c8187'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'bd89cf22f1d243c5baacf660ffa0a9bb'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'approved'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'bdbc02dca0e246009fd5ba291a88a77c'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'category'
                            value: 'training'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'c52c1a7d5c3347c7b9bad5cdd66a73b5'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'spent_on'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'c558fe4f381547e6a1501fdae67be306'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'employee'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'caa07b9234514fafbd238ba8fdc11811'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'category'
                            value: 'equipment'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'cab88eb60876467aa4ceb766b132c614'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'status'
                            value: 'paid'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'cacfca5464624db0892449d766b2f5f5'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'status'
                            value: 'approved'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'cc1e040458b04922bb8de3319b6716ea'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'category'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'd700a516eb2f43b7981fe44876bdf131'
                        key: {
                            application_file: 'fca411ab6f4d4ce68c2c519b610a4ad3'
                            source_artifact: '8f0aa59cb4674b71a0e32220760c8187'
                        }
                    },
                    {
                        table: 'sys_ui_page'
                        id: 'dfb0479e2627464092cdee2a030d23ce'
                        key: {
                            endpoint: 'x_1234_expense_claims.do'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'f6a52866db8b4aa3aca48a4824dc1d66'
                        deleted: true
                        key: {
                            sys_security_acl: '78b3b248cf334ea2a9a95e1c2b2351a6'
                            sys_user_role: {
                                id: '9ad55b73c975406e8e00205ea3979d60'
                                key: {
                                    name: 'x_1234_expense.reviewer'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'f799ef2222324c03a7d240c846e66533'
                        key: {
                            name: 'x_1234_expense/index'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'fca411ab6f4d4ce68c2c519b610a4ad3'
                        key: {
                            name: 'x_1234_expense/vendor-@radix-ui-react-icons--043c9382.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'fe7e699100714ce29477fe5d4aea7491'
                        key: {
                            name: 'x_1234_expense/vendor-lodash--3b5a3103.js.map'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'ffaa38c4bf3442ed9dd620392c1463d4'
                        key: {
                            name: 'x_1234_expense_claim'
                            element: 'number'
                            language: 'en'
                        }
                    },
                ]
            }
        }
    }
}
