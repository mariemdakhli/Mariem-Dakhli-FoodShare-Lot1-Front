import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Redirection auto si token présent dans l'URL (lien email incorrect)
    const token = this.route.snapshot.queryParams['token'];
    if (token) {
      this.router.navigate(['/create-password'], { queryParams: { token } });
    }
  }

  stats = [
    { number: '1 234', label: 'KG de nourriture sauvés' },
    { number: '567', label: 'Dons redistribués' },
    { number: '89', label: 'Associations partenaires' },
    { number: '45', label: 'Commerçants engagés' }
  ];

  features = [
    { icon: '🏪', title: '1. Don', description: 'Les commerçants déposent leurs surplus alimentaires' },
    { icon: '🤝', title: '2. Match', description: 'Attribution automatique aux associations' },
    { icon: '🚚', title: '3. Livraison', description: 'Collecte et distribution par les bénévoles' },
    { icon: '📊', title: '4. Impact', description: 'Suivi en temps réel de l\'impact environnemental' }
  ];
}