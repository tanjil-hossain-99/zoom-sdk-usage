import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ZoomMtg } from "@zoom/meetingsdk";

ZoomMtg.preLoadWasm();
ZoomMtg.prepareWebSDK();

function App() {
  const authEndpoint = "https://zoom-sdk-usage.onrender.com/" //"http://localhost:4000";

  // Placeholder until we implement real “host already joined” detection.
  // When true: disable Host and force Participant.
  const hostPresent = true;

  const meetingNumber = "92067257165";
  const passWord = "7ZaEY0";
  const registrantToken = "";
  const zakToken = "";
  const leaveUrl = "http://localhost:5173";

  const [role, setRole] = useState<"host" | "participant">("host");
  const [userName, setUserName] = useState("Host");
  const [userEmail, setUserEmail] = useState("");

  // Hardcoded host-only password (placeholder until host-join detection is implemented)
  const [hostPasswordInput, setHostPasswordInput] = useState("");
  const HOST_JOIN_PASSWORD = "123456"; // TODO: move to backend/ENV and validate properly

  const isHostPasswordValid = hostPasswordInput === HOST_JOIN_PASSWORD;


  const roleValue = role === "host" ? 1 : 0;

  const canJoin = useMemo(() => {
    return role === "participant"
      ? userName.trim().length > 0 && userEmail.trim().length > 0
      : isHostPasswordValid;
  }, [role, userName, userEmail, isHostPasswordValid]);


  const getSignature = async () => {
    try {
      const req = await fetch(authEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meetingNumber,
          role: roleValue,
          videoWebRtcMode: 1,
        }),
      });
      const res = await req.json();
      const signature = res.signature as string;
      startMeeting(signature);
    } catch (e) {
      console.error(e);
    }
  };

  function startMeeting(signature: string) {
    document.getElementById("zmmtg-root")!.style.display = "block";

    ZoomMtg.init({
      leaveUrl,
      patchJsMedia: true,
      leaveOnPageUnload: true,
      success: () => {
        ZoomMtg.join({
          signature,
          meetingNumber,
          passWord,
          userName,
          userEmail,
          tk: registrantToken,
          zak: zakToken,
          success: (success: unknown) => {
            console.log(success);
          },
          error: (error: unknown) => {
            console.error(error);
          },
        });
      },
      error: (error: unknown) => {
        console.error(error);
      },
    });
  }

  return (
    <div className="h-screen flex flex-col overflow-y-auto bg-slate-950/5 px-4 py-10 pb-20 text-slate-900">
      <main className="mx-auto max-w-2xl rounded-[32px] bg-white/95 p-8 shadow-soft ring-1 ring-slate-900/5 backdrop-blur-xl">
        <div className="space-y-4">
          <span className="inline-flex items-center rounded-full bg-sky-100 px-3 py-1 text-sm font-semibold text-sky-700">
            Zoom Meeting SDK
          </span>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Join the meeting</h1>
          <p className="max-w-2xl text-sm leading-6 text-slate-600">
            Choose your role and provide participant details when required.
          </p>
        </div>

        <section className="mt-8 space-y-6">
          <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-6">

            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">Join as</h2>
                <p className="text-sm text-slate-600">Select host or participant access.</p>
              </div>
            </div>

            <RadioGroup
              className="mt-5 grid gap-3"
              value={role}
              onValueChange={(value: string) => {
                const nextRole = value as "host" | "participant";

                // If host is already present (or detected as such), force participant selection.
                if (hostPresent) {
                  setRole("participant");
                  setUserName("");
                  setUserEmail("");
                  return;
                }

                setRole(nextRole);
                if (nextRole === "host") {
                  setUserName("Host");
                  setUserEmail("");
                } else {
                  setUserName("");
                  setUserEmail("");
                }
              }}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="host" id="host" disabled={hostPresent} />
                <Label htmlFor="host" className="flex-1 cursor-pointer">
                  <div className="text-sm font-semibold text-slate-950">Host</div>
                  <div className="mt-1 text-sm text-slate-600">Join as a host with meeting controls.</div>
                </Label>
              </div>


              <div className="flex items-center space-x-2">
                <RadioGroupItem value="participant" id="participant" />
                <Label htmlFor="participant" className="flex-1 cursor-pointer">
                  <div className="text-sm font-semibold text-slate-950">Participant</div>
                  <div className="mt-1 text-sm text-slate-600">Join with name and email credentials.</div>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {role === "participant" && (
            <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-6">
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-950">Participant details</h2>
                  <p className="text-sm text-slate-600">Enter your display name and email address.</p>
                </div>



                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      type="text"
                      value={userName}
                      onChange={(event: React.ChangeEvent<HTMLInputElement>) => setUserName(event.target.value)}
                      placeholder="Enter your name"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={userEmail}
                      onChange={(event: React.ChangeEvent<HTMLInputElement>) => setUserEmail(event.target.value)}
                      placeholder="Enter your email"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {role === "host" && (
            <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-6">
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-950">Host password</h2>
                  <p className="text-sm text-slate-600">Provide the host password to join as host.</p>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="hostPassword">Password</Label>
                  <Input
                    id="hostPassword"
                    type="password"
                    value={hostPasswordInput}
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                      setHostPasswordInput(event.target.value)
                    }
                    placeholder="Enter host password"
                  />
                  {!isHostPasswordValid && hostPasswordInput.length > 0 && (
                    <p className="text-sm text-red-600">Invalid password.</p>
                  )}
                </div>
              </div>
            </div>
          )}

        </section>


        <Button
          type="button"
          onClick={getSignature}
          disabled={!canJoin}
          className="mt-12 w-full"
        >
          Join Meeting
        </Button>
      </main>
    </div>
  );
}

export default App;

