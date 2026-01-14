export interface Book {
  // Identifiant de l'oeuvre, sous la forme /works/OLxxxxW
  key: string;
  title: string;
  edition_count: number;
  cover_id: number;
  first_publish_year: number;
  subtitle?: string;
  // La description peut être une chaîne ou un objet { value: string } selon l'API
  description?: string | { value: string };
}

