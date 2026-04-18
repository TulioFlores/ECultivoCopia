import Navbar from "@/components/Navbar";
import ProfileContainer from "@/components/Profile/ProfileContainer";

export default function ProfilePage() {
  return (
    <>
      <Navbar activeRoute="perfil" />
      <ProfileContainer />
    </>
  );
}
