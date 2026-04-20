import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-skills',
  templateUrl: './skills.component.html',
  styleUrls: ['./skills.component.css']
})
export class SkillsComponent implements OnInit {

  skills: any[] = [];
  newSkill: string = '';
  searchText: string = '';
  showEditModal: boolean = false;
  editingSkill: any = null;
  editedSkillName: string = '';
  successMessage: string = '';
  showSuccessMessage: boolean = false;
  showDeleteConfirmModal: boolean = false;
  skillToDelete: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadSkills();
  }

  loadSkills() {
    this.http.get<any[]>('http://localhost:8091/api/skills')
      .subscribe(data => {
        this.skills = data;
      });
  }

  addSkill() {
    if (!this.newSkill.trim()) return;

    this.http.post('http://localhost:8091/api/skills', {
      name: this.newSkill
    }).subscribe(() => {
      this.newSkill = '';
      this.loadSkills();
      this.showSuccess('Skill added successfully!');
    });
  }

  deleteSkill(id: number) {
    const skill = this.skills.find(s => s.id === id);
    if (skill) {
      this.skillToDelete = skill;
      this.showDeleteConfirmModal = true;
    }
  }

  confirmDelete() {
    if (this.skillToDelete) {
      this.http.delete(`http://localhost:8091/api/skills/${this.skillToDelete.id}`)
        .subscribe(() => {
          this.loadSkills();
          this.showDeleteConfirmModal = false;
          this.skillToDelete = null;
          this.showSuccess('Skill deleted successfully!');
        });
    }
  }

  cancelDelete() {
    this.showDeleteConfirmModal = false;
    this.skillToDelete = null;
  }

  editSkill(skill: any) {
    this.editingSkill = skill;
    this.editedSkillName = skill.name;
    this.showEditModal = true;
  }

  saveEdit() {
    if (this.editedSkillName.trim() && this.editingSkill) {
      this.http.put(`http://localhost:8091/api/skills/${this.editingSkill.id}`, {
        name: this.editedSkillName
      }).subscribe(() => {
        this.loadSkills();
        this.showEditModal = false;
        this.editingSkill = null;
        this.editedSkillName = '';
        this.showSuccess('Skill updated successfully!');
      });
    }
  }

  cancelEdit() {
    this.showEditModal = false;
    this.editingSkill = null;
    this.editedSkillName = '';
  }

  showSuccess(message: string) {
    this.successMessage = message;
    this.showSuccessMessage = true;
    setTimeout(() => {
      this.showSuccessMessage = false;
    }, 3000);
  }

  filteredSkills() {
    return this.skills.filter(s =>
      s.name.toLowerCase().includes(this.searchText.toLowerCase())
    );
  }
}