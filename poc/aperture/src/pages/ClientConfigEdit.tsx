import { useEffect, useState } from "react";
import { ConfigEditor } from "../components/ConfigEditor";
import apiClient from "../utils/api/ApiClientFactory";
import { Box, Button } from "@mui/material";
import { useNavigate } from "react-router";

const CONFIG_FILE: string = "default.conf";

function ClientConfigEdit() {
    const [content, setContent] = useState<string>("")
    const navigate = useNavigate();
    async function save() {
        apiClient.commitConfig()
            .catch((e) => {throw e})
            
    }
    useEffect(() => {
        apiClient.readConfig(CONFIG_FILE)
            .then(res => setContent(res))
            .catch((e) => {
                console.log(e);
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
                        .catch((e) => console.log(e));
                }}
                save={save}
                validate={apiClient.validateConfig}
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