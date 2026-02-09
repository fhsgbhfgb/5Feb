import { useLocation, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function PatientInfo() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const patient = state?.patient;

  if (!patient) return <p>No patient data</p>;

  return (
    <div className="min-h-screen p-6 bg-blue-50">
      <Card className="max-w-xl mx-auto">
        <CardHeader>
          <CardTitle>Patient Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p><b>Name:</b> {patient.name}</p>
          <p><b>Age:</b> {patient.age}</p>
          <p><b>Gender:</b> {patient.gender}</p>
          <p><b>DOB:</b> {patient.dob}</p>
          <p><b>Grade:</b> {patient.grade}</p>

          <Button className="mt-4" onClick={() => navigate(-1)}>
            Back
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
