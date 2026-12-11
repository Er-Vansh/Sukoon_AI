import { useParams } from "react-router-dom"
import { CounselorVideoRoom } from "@/components/counsellor-video-room"

export default function MeetingPage({ user }) {
  const { roomId } = useParams()
  return <CounselorVideoRoom roomId={roomId} userId={user.id} />
}

