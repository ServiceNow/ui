import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    bom_json: {
                        table: 'sys_module'
                        id: '35221c0a26304aad93097d16ac3955a7'
                    }
                    'incident-probe-abort-declarative': {
                        table: 'sys_script'
                        id: '89350740532a43198deb551a86923446'
                    }
                    'incident-probe-abort-delete': {
                        table: 'sys_script'
                        id: '287e1497fc9748fe86bc670c960a0295'
                    }
                    'incident-probe-async': {
                        table: 'sys_script'
                        id: 'be42c43f67094fe2874a77150b67ab9b'
                    }
                    'incident-probe-mutate': {
                        table: 'sys_script'
                        id: '30f0d8f47aee4de6a2a9a929ab62ebfd'
                    }
                    'node_modules/@servicenow/ui-react/dist/NowListFilters.css': {
                        table: 'sys_ux_theme_asset'
                        id: '525222af98034dbb88611902ff19f7a6'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '98433b0422b4451095f0add3bcc74ae6'
                    }
                    'src_server_business-rules_incident-probes_ts': {
                        table: 'sys_module'
                        id: '693149124c9e4663a66fc8e8064157be'
                    }
                }
                composite: [
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '129d1eb55707429d86d8678d16fb0401'
                        key: {
                            application_file: '7ee3b1b56f044cfb81411c6ecb1deb43'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '2323ff54091141ecb87f54adfe1074c8'
                        key: {
                            application_file: 'e535470d969649708ac6f807d6d99c12'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '2c1070ec48ad4b7db5f7c86f04c4c9c3'
                        key: {
                            application_file: 'e2301f3160f045f1b419d36b0f20bce0'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '2f6f91e41b394146b4cb46bca54d0655'
                        key: {
                            application_file: 'ca2c126074ed4a378a13b615f53589b3'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '31d6481600044e5fad61d9f08da55a31'
                        deleted: true
                        key: {
                            application_file: '44284ddc8a5646358e8805ff52bba9a8'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '325459a15dc8464dbb500ea13c229f4e'
                        deleted: true
                        key: {
                            name: 'sn_incident_manage/vendor-react-dom--7f5890ee'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '44284ddc8a5646358e8805ff52bba9a8'
                        deleted: true
                        key: {
                            name: 'sn_incident_manage/vendor-lodash--47834a34.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '489b46824cf54de3a79f6c3c22ca6e3f'
                        key: {
                            name: 'sn_incident_manage/vendor-react-dom--97653226.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '5671ed6d600b4c04a0b68c0532db02cf'
                        deleted: true
                        key: {
                            application_file: 'f2383ae3b3a14545ac07888d3aeb0b67'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '58cbee54303347c7b80d13ee5618d3b3'
                        key: {
                            application_file: '489b46824cf54de3a79f6c3c22ca6e3f'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '5b3d8ec9dbc049fd93c07df25939eb89'
                        key: {
                            application_file: '8793267b139c44768cfb1cb9ab450866'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '6adaffd846874a6ca7e1f5cbd69bf1b6'
                        deleted: true
                        key: {
                            name: 'sn_incident_manage/vendor-react-dom--7f5890ee.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '7ee3b1b56f044cfb81411c6ecb1deb43'
                        key: {
                            name: 'sn_incident_manage/main.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '82f8be395fba4491816d8546e1f6ad23'
                        key: {
                            application_file: 'f46f5b8cac4046d79fa34ccead24ac8c'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '8793267b139c44768cfb1cb9ab450866'
                        key: {
                            name: 'sn_incident_manage/vendor-@radix-ui-react-icons--d783bf68.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '9426397de6e544bfab2211ca8fd06c72'
                        deleted: true
                        key: {
                            application_file: '6adaffd846874a6ca7e1f5cbd69bf1b6'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'af6a2d9eb40c4d959a5c79cf279d3e88'
                        deleted: true
                        key: {
                            name: 'sn_incident_manage/index.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'c132fa3999c444f1b96c47487cce5ba5'
                        deleted: true
                        key: {
                            application_file: '325459a15dc8464dbb500ea13c229f4e'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sys_ui_page'
                        id: 'ca2c126074ed4a378a13b615f53589b3'
                        key: {
                            endpoint: 'sn_incident_manage_incident_manager.do'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'e2301f3160f045f1b419d36b0f20bce0'
                        key: {
                            name: 'sn_incident_manage/vendor-@radix-ui-react-icons--d783bf68'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'e535470d969649708ac6f807d6d99c12'
                        key: {
                            name: 'sn_incident_manage/vendor-react-dom--97653226'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact'
                        id: 'e7af19d42b664cf6a9a54f4f970247ca'
                        key: {
                            name: 'sn_incident_manage_incident_manager.do - BYOUI Files'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'e9752d8b29e24220a0bde44bfab46fb3'
                        deleted: true
                        key: {
                            name: 'sn_incident_manage/index'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'f2383ae3b3a14545ac07888d3aeb0b67'
                        deleted: true
                        key: {
                            name: 'sn_incident_manage/vendor-lodash--47834a34'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'f46f5b8cac4046d79fa34ccead24ac8c'
                        key: {
                            name: 'sn_incident_manage/main'
                        }
                    },
                ]
            }
        }
    }
}
