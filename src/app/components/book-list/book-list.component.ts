import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BookService } from '../../services/book.service';
import { Book } from '../../models/book.model';

@Component({
  selector: 'app-book-list',
  templateUrl: './book-list.component.html',
  styleUrls: ['./book-list.component.css']
})
export class BookListComponent implements OnInit {
  booksList: Book[] = [];
  loading = false;
  error = '';

  constructor(
    private bookService: BookService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.fetchDefaultBooks();
  }

  fetchDefaultBooks(): void {
    this.loading = true;
    this.error = '';
    this.bookService.getBooksList().subscribe({
      next: (data) => {
        this.booksList = data.works || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur lors du chargement des livres.';
        this.loading = false;
      }
    });
  }

  onSearch(criteria: {
    title: string;
    author: string;
    isbn: string;
    keywords: string;
    year: string;
  }): void {
    const { title, author, isbn, keywords, year } = criteria;

    if (!title && !author && !isbn && !keywords && !year) {
      this.fetchDefaultBooks();
      return;
    }

    this.loading = true;
    this.error = '';

    // Cas simples : un seul critère principal => on utilise les méthodes dédiées
    if (title && !author && !isbn && !keywords && !year) {
      this.bookService.searchBooksByTitle(title).subscribe({
        next: (data) => {
          const docs: any[] = data.docs || [];
          this.booksList = docs.map((doc: any) =>
            this.mapSearchDocToBook(doc)
          );
          this.loading = false;
        },
        error: () => {
          this.error = 'Erreur lors de la recherche par titre.';
          this.loading = false;
        }
      });
      return;
    }

    if (year && !title && !author && !isbn && !keywords) {
      this.bookService.searchBooksByYear(year).subscribe({
        next: (data) => {
          const yearNumber = Number(year);
          const docs: any[] = (data.docs || []).filter(
            (d: any) => d.first_publish_year === yearNumber
          );
          this.booksList = docs.map((doc: any) =>
            this.mapSearchDocToBook(doc)
          );
          this.loading = false;
        },
        error: () => {
          this.error = 'Erreur lors de la recherche par année.';
          this.loading = false;
        }
      });
      return;
    }

    // Cas combinés / autres critères : on passe par la recherche avancée
    this.bookService
      .searchBooksAdvanced({ title, author, isbn, keywords, year })
      .subscribe({
        next: (data) => {
          let docs: any[] = data.docs || [];

          if (author) {
            const a = author.toLowerCase();
            docs = docs.filter((d) =>
              (d.author_name || []).some((name: string) =>
                name.toLowerCase().includes(a)
              )
            );
          }

          if (isbn) {
            const i = isbn.toLowerCase();
            docs = docs.filter((d) =>
              (d.isbn || []).some((code: string) =>
                String(code).toLowerCase().includes(i)
              )
            );
          }

          if (keywords) {
            const k = keywords.toLowerCase();
            docs = docs.filter((d) => {
              const inTitle =
                d.title && d.title.toLowerCase().includes(k);
              const inSubjects = (d.subject || []).some((s: string) =>
                s.toLowerCase().includes(k)
              );
              return inTitle || inSubjects;
            });
          }

          if (year) {
            const yearNumber = Number(year);
            docs = docs.filter(
              (d) => d.first_publish_year === yearNumber
            );
          }

          this.booksList = docs.map((doc: any) =>
            this.mapSearchDocToBook(doc)
          );
          this.loading = false;
        },
        error: () => {
          this.error = 'Erreur lors de la recherche.';
          this.loading = false;
        }
      });
  }

  mapSearchDocToBook(doc: any): Book {
    return {
      key: doc.key,
      title: doc.title,
      edition_count: doc.edition_count || 0,
      cover_id: doc.cover_i,
      first_publish_year: doc.first_publish_year,
      subtitle: doc.subtitle,
      description: undefined
    };
  }

  getCoverUrl(book: Book): string {
    if (!book.cover_id) {
      return 'https://via.placeholder.com/128x180?text=No+Cover';
    }
    return `https://covers.openlibrary.org/b/id/${book.cover_id}-M.jpg`;
  }

  getBookIdFromKey(key: string): string {
    // key est de la forme /works/OLxxxxW -> on récupère la dernière partie
    const parts = key.split('/');
    return parts[parts.length - 1];
  }

  openDetails(book: Book): void {
    const id = this.getBookIdFromKey(book.key);
    this.router.navigate(['/books', id]);
  }
}

