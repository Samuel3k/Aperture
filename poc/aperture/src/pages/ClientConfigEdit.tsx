import { useEffect, useState } from "react";
import { ConfigEditor } from "../components/ConfigEditor";
import apiClient from "../utils/api/ApiClientFactory";
import { Box, Button } from "@mui/material";
import { useNavigate } from "react-router";
import { warn, debug, trace, info, error } from '@tauri-apps/plugin-log';

const CONFIG_FILE: string = "default.conf";

function ClientConfigEdit() {
    const [content, setContent] = useState<string>("")
    const navigate = useNavigate();
    async function save() {
        apiClient.commitConfig()
            .catch((e) => {throw e}); 
    }
    useEffect(() => {
        error("here");
        apiClient.readConfig(CONFIG_FILE)
            .then((res) =>{
                error("got here");
                setContent(res);
            } )
            .catch((e) => {
                error(e);
                apiClient.createDefaultConfig(CONFIG_FILE).then(() => {
                    apiClient.readConfig(CONFIG_FILE)
                    .then(res => setContent(res))
                })
                
            });
    }, []);
    return(
        <Box
            sx={{ height: "100vh", display: "flex", flexDirection: "column" }}
        >
            <Box sx={{ height: "80%", flexGrow: 1}}>
                <ConfigEditor
                content={content}
                setContent={async (newContent) => {
                    setContent(newContent);
                    apiClient.updateConfigString(newContent)
                        .catch((e) => error(e));
                }}
                save={save}
                validate={async () => {
                    try {
                        await apiClient.validateConfig();
                        return true;
                    } catch (e: any) {
                        error(e.toString());
                        return false;
                    }
                    }
                }
            />
            </Box>
            <Box sx={{ height: "20%", flexGrow: 1}}>
                <Button
                    onClick={() => {
                        apiClient.endConfigSession();
                        navigate("/");
                    }}
                >Back to login</Button>
            </Box>
            
        </Box>
        
    )
}
export default ClientConfigEdit;