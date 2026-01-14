import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BookService {

  private readonly SUBJECT_URL = 'https://openlibrary.org/subjects/computers.json';
  private readonly WORK_URL = 'https://openlibrary.org/works';
  private readonly SEARCH_URL = 'https://openlibrary.org/search.json';

  constructor(private http: HttpClient) { }

  /**
   * Retourne la liste de tous les livres d'informatique.
   * Renvoie un observable de type any (conforme à l'énoncé).
   */
  getBooks(): Observable<any> {
    return this.http.get<any>(this.SUBJECT_URL);
  }

  /**
   * Alias utilisé dans l'énoncé pour le composant book-list.
   */
  getBooksList(): Observable<any> {
    return this.getBooks();
  }

  /**
   * Cherche un livre par son identifiant (sans le préfixe /works/).
   * Exemple : id = 'OL17365W'
   */
  getBookById(id: string): Observable<any> {
    const url = `${this.WORK_URL}/${id}.json`;
    return this.http.get<any>(url);
  }

  /**
   * Recherche les livres par titre en utilisant l'API de recherche.
   */
  searchBooksByTitle(title: string): Observable<any> {
    const params = new HttpParams().set('title', title);
    return this.http.get<any>(this.SEARCH_URL, { params });
  }

  /**
   * Recherche les livres par année de première édition.
   */
  searchBooksByYear(year: string): Observable<any> {
    const params = new HttpParams().set('first_publish_year', year);
    return this.http.get<any>(this.SEARCH_URL, { params });
  }

  /**
   * Recherche avancée : titre, auteur, ISBN, mots-clés, année.
   */
  searchBooksAdvanced(criteria: {
    title?: string;
    author?: string;
    isbn?: string;
    keywords?: string;
    year?: string;
  }): Observable<any> {
    let params = new HttpParams();

    if (criteria.title) {
      params = params.set('title', criteria.title);
    }

    if (criteria.author) {
      params = params.set('author', criteria.author);
    }

    if (criteria.isbn) {
      params = params.set('isbn', criteria.isbn);
    }

    if (criteria.keywords) {
      // champ libre de recherche
      params = params.set('q', criteria.keywords);
    }

    if (criteria.year) {
      params = params.set('first_publish_year', criteria.year);
    }

    return this.http.get<any>(this.SEARCH_URL, { params });
  }
}

