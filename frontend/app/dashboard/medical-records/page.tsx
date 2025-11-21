"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { FileText, Calendar, User, Pill, Activity, AlertCircle, Search, Link2, Loader2, RefreshCw } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import authService from "@/services/auth"

interface MedicalRecord {
  _id: string
  patient_name: string
  age: number
  gender: string
  diagnosis: string
  admission_date: string
  discharge_date: string
  treatment_type: string
  medication: string
  session_count: number
  severity_level: string
  outcome: string
  doctor_description: string
  doctor_statement: string
}

export default function MedicalRecordsPage() {
  const [records, setRecords] = useState<MedicalRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [linking, setLinking] = useState(false)
  const [patientName, setPatientName] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    fetchMedicalRecords()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchMedicalRecords = async () => {
    try {
      setLoading(true)
      console.log('[Medical Records] Fetching medical records...')
      
      // Check if user is authenticated first
      const token = authService.isAuthenticated();
      if (!token) {
        console.error('[Medical Records] User not authenticated');
        toast({
          title: "Authentication Required",
          description: "Please log in to view your medical records.",
          variant: "destructive",
        })
        setLoading(false)
        return
      }
      
      const response = await authService.getMedicalRecords()
      console.log('[Medical Records] Full Response:', JSON.stringify(response, null, 2))
      
      // Check if response has data
      if (response && response.success && response.data) {
        console.log('[Medical Records] ✅ Records loaded successfully')
        console.log('[Medical Records] Data:', response.data)
        setRecords(response.data)
      } else if (response && response.success && !response.data && response.message) {
        // No records found - try auto-linking
        console.log('[Medical Records] No records found, attempting auto-link...')
        tryAutoLink()
      } else if (response && response.message) {
        // Other messages
        console.log('[Medical Records] Message:', response.message)
        // Don't show error toast for "No records found" - let user search
      } else {
        console.error('[Medical Records] Unexpected response:', response)
        // Only show error if it's an actual error
        if (response && !response.success) {
          toast({
            title: "Error",
            description: response.message || "Failed to load medical records.",
            variant: "destructive",
          })
        }
      }
    } catch (error: any) {
      console.error("[Medical Records] Failed to fetch:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to load medical records. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const tryAutoLink = async () => {
    try {
      console.log('[Medical Records] Starting auto-link process...')
      // Try common name variations
      const namesToTry = ['Vibha', 'Vibha Gothe', 'vibha']
      for (const name of namesToTry) {
        console.log(`[Medical Records] Trying to link with name: "${name}"`)
        try {
          const response = await authService.linkPatientByName(name)
          console.log(`[Medical Records] Link response for "${name}":`, response)
          if (response && response.success && response.data) {
            console.log('[Medical Records] ✅ Auto-linked successfully!')
            setRecords(response.data)
            toast({
              title: "Success",
              description: "Medical records linked automatically!",
            })
            return
          }
        } catch (err) {
          console.log(`[Medical Records] Error linking with "${name}":`, err)
        }
      }
      console.log('[Medical Records] Auto-link completed, no matches found')
    } catch (error) {
      console.log('[Medical Records] Auto-link failed:', error)
    }
  }

  const handleLinkPatient = async () => {
    if (!patientName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a patient name",
        variant: "destructive",
      })
      return
    }

    try {
      setLinking(true)
      const response = await authService.linkPatientByName(patientName)
      
      if (response.success && response.data) {
        setRecords(response.data)
        setPatientName("")
        toast({
          title: "Success",
          description: response.message || "Patient record linked successfully",
        })
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to link patient record",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Failed to link patient:", error)
      toast({
        title: "Error",
        description: "Failed to link patient record. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLinking(false)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'low':
        return 'bg-green-500/10 text-green-600 border-green-500/20'
      case 'moderate':
        return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20'
      case 'high':
        return 'bg-red-500/10 text-red-600 border-red-500/20'
      default:
        return 'bg-gray-500/10 text-gray-600 border-gray-500/20'
    }
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-foreground">Medical Records</h1>
            <p className="text-lg text-muted-foreground">
              View your medical history and treatment information
            </p>
          </div>
          <Button
            onClick={fetchMedicalRecords}
            disabled={loading}
            variant="outline"
            className="bg-transparent"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

               {!records ? (
                 /* Link Patient Section */
                 <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                   <CardHeader>
                     <div className="flex items-center gap-2">
                       <Link2 className="w-5 h-5 text-primary" />
                       <CardTitle>Link Your Medical Records</CardTitle>
                     </div>
                     <CardDescription>
                       Connect your account to your medical records by searching for your patient name
                     </CardDescription>
                   </CardHeader>
                   <CardContent className="space-y-4">
                     <div className="space-y-2">
                       <Label htmlFor="patientName">Patient Name</Label>
                       <div className="flex gap-2">
                         <Input
                           id="patientName"
                           placeholder="Enter your name (e.g., Vibha)"
                           value={patientName}
                           onChange={(e) => setPatientName(e.target.value)}
                           className="bg-background border-border/60 focus:border-primary"
                           onKeyPress={(e) => e.key === 'Enter' && handleLinkPatient()}
                         />
                         <Button
                           onClick={handleLinkPatient}
                           disabled={linking || !patientName.trim()}
                           className="bg-primary hover:bg-primary/90"
                         >
                           {linking ? (
                             <>
                               <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                               Linking...
                             </>
                           ) : (
                             <>
                               <Search className="w-4 h-4 mr-2" />
                               Search
                             </>
                           )}
                         </Button>
                       </div>
                       <p className="text-xs text-muted-foreground">
                         Enter your first name or full name to search for your medical records
                       </p>
                       <div className="pt-2 space-y-2">
                         <Button
                           onClick={() => {
                             setPatientName("Vibha")
                             handleLinkPatient()
                           }}
                           disabled={linking}
                           variant="outline"
                           className="w-full"
                         >
                           <Link2 className="w-4 h-4 mr-2" />
                           Quick Link: Load Vibha's Records
                         </Button>
                         <Button
                           onClick={fetchMedicalRecords}
                           disabled={loading}
                           variant="default"
                           className="w-full bg-primary hover:bg-primary/90"
                         >
                           <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                           {loading ? 'Loading...' : 'Load My Records'}
                         </Button>
                       </div>
                     </div>
                   </CardContent>
                 </Card>
               ) : (
          /* Medical Records Display */
          <div className="space-y-6">
            {/* Patient Information */}
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" />
                    <CardTitle>Patient Information</CardTitle>
                  </div>
                  <Badge className={getSeverityColor(records.severity_level)}>
                    {records.severity_level}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-muted-foreground">Patient Name</Label>
                    <p className="text-lg font-medium">{records.patient_name}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Age</Label>
                    <p className="text-lg font-medium">{records.age} years</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Gender</Label>
                    <p className="text-lg font-medium">{records.gender}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Diagnosis</Label>
                    <p className="text-lg font-medium">{records.diagnosis}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Treatment Information */}
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary" />
                  <CardTitle>Treatment Information</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-muted-foreground flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Admission Date
                    </Label>
                    <p className="text-lg font-medium">{records.admission_date}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Discharge Date
                    </Label>
                    <p className="text-lg font-medium">{records.discharge_date}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Treatment Type</Label>
                    <p className="text-lg font-medium">{records.treatment_type}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Sessions</Label>
                    <p className="text-lg font-medium">{records.session_count} sessions</p>
                  </div>
                </div>
                <Separator />
                <div>
                  <Label className="text-sm text-muted-foreground flex items-center gap-2">
                    <Pill className="w-4 h-4" />
                    Medication
                  </Label>
                  <p className="text-lg font-medium mt-1">{records.medication}</p>
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Outcome</Label>
                  <p className="text-lg font-medium">{records.outcome}</p>
                </div>
              </CardContent>
            </Card>

            {/* Doctor Notes */}
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  <CardTitle>Doctor's Notes</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm text-muted-foreground">Description</Label>
                  <p className="text-foreground mt-2 leading-relaxed">{records.doctor_description}</p>
                </div>
                <Separator />
                <div>
                  <Label className="text-sm text-muted-foreground flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Doctor's Statement
                  </Label>
                  <p className="text-foreground mt-2 leading-relaxed">{records.doctor_statement}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}

