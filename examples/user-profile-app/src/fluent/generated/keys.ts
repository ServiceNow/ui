import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    bom_json: {
                        table: 'sys_module'
                        id: '426d181efe47492a9eb1ba64e32b98e2'
                    }
                    'node_modules/@radix-ui/themes/styles.css': {
                        table: 'sys_ux_theme_asset'
                        id: '6c28c07b13644af8bf10cd36157dbe66'
                        deleted: true
                    }
                    package_json: {
                        table: 'sys_module'
                        id: 'fb7033e63b164f58b6bc8874ac25d522'
                    }
                }
                composite: [
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '08d18889489448c29523bcef9db9f414'
                        deleted: true
                        key: {
                            application_file: '606075827f014d07a755ecd9e9af0f26'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '0bf0a37293ac475387b29f26ad711eee'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--e1ac4045'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '193573b5903543f4b86e85dd2a2d803a'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--003b9c7e.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '1e67f7a3e2304c04af0212820fd25a38'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--1be5e29d'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '2ceb6d44c0214d79bbabcb763d22e19e'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-@radix-ui-themes--0e461cb4'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '4ba87b06ad3546f2b4ce04db935de602'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--20e1db32'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '4ef9c06c8bc14eeb8dcec94231446775'
                        deleted: true
                        key: {
                            application_file: '4ba87b06ad3546f2b4ce04db935de602'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '503abdf5edf64d98acf6cefa99380726'
                        key: {
                            application_file: 'a8b83933b6174516adff83535e9460e7'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '51324e7fbf324dcea885df3c2de03458'
                        key: {
                            name: 'x_snc_nsu_examples/index.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '606075827f014d07a755ecd9e9af0f26'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--003b9c7e'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '6e317229ba9b4548af9f9bfc819eb0e0'
                        deleted: true
                        key: {
                            application_file: '2ceb6d44c0214d79bbabcb763d22e19e'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '70ca81ff252b439ea9ff3ab0031527e6'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-@radix-ui-react-icons--7edd4098.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '726a4291b7f34c9bac13d0db8e6dc025'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--e1ac4045.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '745303fbcec14270ac9a268f3ad32f43'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--60011df1.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '7894c59114b546e8aeb97621c1c31836'
                        deleted: true
                        key: {
                            application_file: '1e67f7a3e2304c04af0212820fd25a38'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '7be5a28871d74e66b3f58804566ff900'
                        key: {
                            application_file: 'c07514bf93df4d96a2ebd466e2b97519'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '91de8bb309ce44b2854abd23df1fd23d'
                        key: {
                            application_file: '70ca81ff252b439ea9ff3ab0031527e6'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '95046bb677d849cda35412cd9e47352e'
                        deleted: true
                        key: {
                            application_file: '193573b5903543f4b86e85dd2a2d803a'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '9e0a54ceca714e67bff9a57618879b32'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--20e1db32.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a21d2f879aa7492ead02b525b6521a49'
                        deleted: true
                        key: {
                            application_file: '0bf0a37293ac475387b29f26ad711eee'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ui_page'
                        id: 'a7e066da560a41c9801a346f098e1e0a'
                        key: {
                            endpoint: 'x_snc_nsu_examples_user_profile.do'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'a8b83933b6174516adff83535e9460e7'
                        key: {
                            name: 'x_snc_nsu_examples/main.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'b030eca6a5084047b7ef2ea5223be015'
                        key: {
                            application_file: 'f465a2b8b04a448dbaf049d1c240e462'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'b60c205f38d9416091dfc9c3c83710ee'
                        key: {
                            application_file: 'a7e066da560a41c9801a346f098e1e0a'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'c07514bf93df4d96a2ebd466e2b97519'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-lodash--3b5a3103.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'c1461fda83f54f5a868d07c47045d1ea'
                        key: {
                            application_file: '745303fbcec14270ac9a268f3ad32f43'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'c4bbc816acf74be0a86ab40e24970d33'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-lodash--3b5a3103'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'c6fb52ac037b4ae9818765ca85389b7f'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-@radix-ui-react-icons--7edd4098'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'cd6caaebcdcd42fa993f212a4d6fc7f8'
                        key: {
                            application_file: 'c6fb52ac037b4ae9818765ca85389b7f'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'd82521d8fd934b84985334aca6e864e2'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-@radix-ui-themes--0e461cb4.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'd85277bf0c8b4feebbed71987b8abab6'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--60011df1'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'dae3170297e448fba49cb9940b485ec8'
                        key: {
                            application_file: 'c4bbc816acf74be0a86ab40e24970d33'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact'
                        id: 'e037bdebed1f4f5baed85905321880e7'
                        key: {
                            name: 'x_snc_nsu_examples_user_profile.do - BYOUI Files'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'e3fe64e1197a4f06a278605270897d82'
                        key: {
                            name: 'x_snc_nsu_examples/index'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'e59540fd04d345e1a6aed8378f3a115d'
                        deleted: true
                        key: {
                            application_file: '726a4291b7f34c9bac13d0db8e6dc025'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'e72466ff9c474667b1746883a79a0e53'
                        deleted: true
                        key: {
                            application_file: '9e0a54ceca714e67bff9a57618879b32'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'e73f55b17b6d41fb950bb3a47c1f9c7f'
                        deleted: true
                        key: {
                            application_file: 'f23589c8ab264f519d6390de96cccc83'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'f23589c8ab264f519d6390de96cccc83'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--1be5e29d.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'f465a2b8b04a448dbaf049d1c240e462'
                        key: {
                            name: 'x_snc_nsu_examples/main'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'f777f445598e400c9bf867bd51a2d111'
                        key: {
                            application_file: 'd85277bf0c8b4feebbed71987b8abab6'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'fa20182526304932b5d26d75a491fbb0'
                        deleted: true
                        key: {
                            application_file: 'd82521d8fd934b84985334aca6e864e2'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                ]
            }
        }
    }
}
