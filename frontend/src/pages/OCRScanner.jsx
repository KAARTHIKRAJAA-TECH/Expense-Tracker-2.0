import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScanLine, Upload, ArrowRight, Camera } from "lucide-react";
import { api } from "@/lib/api";
export default function OCRScanner() {
    const [image, setImage] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [extractedText, setExtractedText] = useState("");
    const [scanning, setScanning] = useState(false);
    const [parsedData, setParsedData] = useState({});
    const [createdExpense, setCreatedExpense] = useState(null);
    const [error, setError] = useState("");
    const fileRef = useRef(null);
    const cameraRef = useRef(null);
    const navigate = useNavigate();
    const handleFile = (e) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        setImageFile(file);
        const reader = new FileReader();
        reader.onload = () => {
            setImage(reader.result);
            setExtractedText("");
            setParsedData({});
            setCreatedExpense(null);
            setError("");
        };
        reader.readAsDataURL(file);
    };
    const scanReceipt = async () => {
        if (!imageFile)
            return;
        setScanning(true);
        try {
            const formData = new FormData();
            formData.append("receipt", imageFile);
            const data = await api.postForm("/ocr/receipt", formData);
            setExtractedText(data.extractedText || "");
            setParsedData(data.parsedData || {});
            setCreatedExpense(data.expense || null);
        }
        catch (err) {
            setError(err.message || "Failed to scan receipt. Please try again.");
        }
        finally {
            setScanning(false);
        }
    };
    const goToDashboard = () => navigate("/");
    return (<div className="mx-auto w-full max-w-6xl space-y-6 animate-in fade-in-0 duration-300">
      <h1 className="text-2xl font-bold">OCR Receipt Scanner</h1>

      <Card>
        <CardHeader><CardTitle className="text-lg">Upload Receipt</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="border-2 border-dashed border-border rounded-xl p-6 sm:p-10 text-center cursor-pointer hover:border-primary/50 transition-colors" onClick={() => fileRef.current?.click()}>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile}/>
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile}/>
            {image ? (<img src={image} alt="Receipt" className="max-h-48 sm:max-h-64 mx-auto rounded-lg"/>) : (<div className="space-y-2">
                <Upload className="h-10 w-10 mx-auto text-muted-foreground"/>
                <p className="text-muted-foreground">Click or drag to upload a receipt image</p>
              </div>)}
          </div>

          <Button variant="outline" className="w-full" onClick={() => cameraRef.current?.click()}>
            <Camera className="h-4 w-4 mr-2"/>
            Open Camera
          </Button>

          {image && (<Button onClick={scanReceipt} disabled={scanning} className="w-full">
              <ScanLine className="h-4 w-4 mr-2"/>
              {scanning ? "Processing..." : "Scan & Add Expense"}
            </Button>)}
        </CardContent>
      </Card>

      {error && (<Card>
          <CardHeader><CardTitle className="text-lg">Scan Error</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-destructive">{error}</p>
          </CardContent>
        </Card>)}

      {extractedText && (<Card>
          <CardHeader><CardTitle className="text-lg">Extracted Text</CardTitle></CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap text-sm bg-muted rounded-lg p-4 max-h-48 overflow-auto">{extractedText}</pre>
          </CardContent>
        </Card>)}

      {parsedData.amount && (<Card>
          <CardHeader><CardTitle className="text-lg">Detected Data</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-muted rounded-lg p-3">
                <p className="text-sm text-muted-foreground">Amount</p>
                <p className="font-bold text-lg">₹{parsedData.amount}</p>
              </div>
              <div className="bg-muted rounded-lg p-3">
                <p className="text-sm text-muted-foreground">Merchant</p>
                <p className="font-bold">{parsedData.merchant || "—"}</p>
              </div>
              <div className="bg-muted rounded-lg p-3">
                <p className="text-sm text-muted-foreground">Date</p>
                <p className="font-bold">{parsedData.date || "—"}</p>
              </div>
            </div>
            {createdExpense ? (<Button onClick={goToDashboard} className="w-full">
                Expense added. Go to Dashboard <ArrowRight className="h-4 w-4 ml-2"/>
              </Button>) : null}
          </CardContent>
        </Card>)}
    </div>);
}
