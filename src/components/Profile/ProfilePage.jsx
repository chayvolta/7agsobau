import ProfileModal from './ProfileModal';

/**
 * ProfilePage - Full page view of the user profile.
 * Rendered when the URL contains `?profile=true`.
 */
const ProfilePage = () => {
  const handleClose = () => {
    // Volver al estado anterior sin recargar toda la página
    window.history.back();
  };

  return (
    <div className="w-full h-screen bg-[#F2DCD1] relative overflow-y-auto">
      {/* Botón de regreso removido */}

      {/* Contenido del perfil (ProfileModal se ajustará al estar isOpen) */}
      <ProfileModal isOpen={true} onClose={handleClose} />
    </div>
  );
};

export default ProfilePage;
