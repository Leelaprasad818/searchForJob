import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {BsSearch} from 'react-icons/bs'

import Header from '../Header'
import ProfileDetails from '../ProfileDetails'
import JobCard from '../JobCard'
import {
  employmentTypesList,
  salaryRangesList,
  apiStatusConstants,
} from '../../constants'

import './index.css'

class Jobs extends Component {
  state = {
    jobsList: [],
    jobsApiStatus: apiStatusConstants.initial,
    searchInput: '',
    selectedEmploymentTypes: [],
    selectedMinimumPackage: '',
  }

  componentDidMount() {
    this.getJobs()
  }

  getJobs = async () => {
    this.setState({jobsApiStatus: apiStatusConstants.inProgress})
    const {searchInput, selectedEmploymentTypes, selectedMinimumPackage} =
      this.state

    const jwtToken = Cookies.get('jwt_token')

    const employmentTypeString = selectedEmploymentTypes.join(',')

    const apiUrl = `https://apis.ccbp.in/jobs?employment_type=${employmentTypeString}&minimum_package=${selectedMinimumPackage}&search=${searchInput}`

    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }

    const response = await fetch(apiUrl, options)

    if (response.ok) {
      const fetchedData = await response.json()
      const updatedJobs = fetchedData.jobs.map(job => ({
        companyLogoUrl: job.company_logo_url,
        employmentType: job.employment_type,
        id: job.id,
        jobDescription: job.job_description,
        location: job.location,
        packagePerAnnum: job.package_per_annum,
        rating: job.rating,
        title: job.title,
      }))

      if (updatedJobs.length > 0) {
        this.setState({
          jobsList: updatedJobs,
          jobsApiStatus: apiStatusConstants.success,
        })
      } else {
        this.setState({
          jobsList: [],
          jobsApiStatus: apiStatusConstants.noJobs,
        })
      }
    } else {
      this.setState({jobsApiStatus: apiStatusConstants.failure})
    }
  }

  // --- Search Input Handlers ---
  onChangeSearchInput = event => {
    this.setState({searchInput: event.target.value})
  }

  onEnterSearchInput = event => {
    if (event.key === 'Enter') {
      this.getJobs()
    }
  }

  onClickSearchButton = () => {
    this.getJobs()
  }

  renderSearchInput = () => {
    const {searchInput} = this.state
    return (
      <div className="search-input-container">
        <input
          type="search"
          className="search-input"
          placeholder="Search"
          value={searchInput}
          onChange={this.onChangeSearchInput}
          onKeyDown={this.onEnterSearchInput}
        />
        <button
          type="button"
          data-testid="searchButton"
          className="search-button"
          onClick={this.onClickSearchButton}
        >
          <BsSearch className="search-icon" />
        </button>
      </div>
    )
  }

  // --- Filters Handlers ---
  onChangeEmploymentType = event => {
    const {selectedEmploymentTypes} = this.state
    const employmentTypeId = event.target.id

    let newSelectedTypes
    if (selectedEmploymentTypes.includes(employmentTypeId)) {
      newSelectedTypes = selectedEmploymentTypes.filter(
        id => id !== employmentTypeId,
      )
    } else {
      newSelectedTypes = [...selectedEmploymentTypes, employmentTypeId]
    }

    this.setState({selectedEmploymentTypes: newSelectedTypes}, this.getJobs)
  }

  renderEmploymentTypeFilters = () => (
    <>
      <h1 className="filter-heading">Type of Employment</h1>
      <ul className="filters-list">
        {employmentTypesList.map(type => (
          <li className="filter-list-item" key={type.employmentTypeId}>
            <input
              type="checkbox"
              id={type.employmentTypeId}
              className="checkbox-input"
              onChange={this.onChangeEmploymentType}
            />
            <label htmlFor={type.employmentTypeId} className="checkbox-label">
              {type.label}
            </label>
          </li>
        ))}
      </ul>
    </>
  )

  onChangeSalaryRange = event => {
    this.setState({selectedMinimumPackage: event.target.id}, this.getJobs)
  }

  renderSalaryRangeFilters = () => (
    <>
      <h1 className="filter-heading">Salary Range</h1>
      <ul className="filters-list">
        {salaryRangesList.map(range => (
          <li className="filter-list-item" key={range.salaryRangeId}>
            <input
              type="radio"
              id={range.salaryRangeId}
              name="salary-range"
              className="radio-input"
              onChange={this.onChangeSalaryRange}
            />
            <label htmlFor={range.salaryRangeId} className="radio-label">
              {range.label}
            </label>
          </li>
        ))}
      </ul>
    </>
  )

  renderFiltersGroup = () => (
    <div className="filters-group-container">
      <ProfileDetails />
      <hr className="separator" />
      {this.renderEmploymentTypeFilters()}
      <hr className="separator" />
      {this.renderSalaryRangeFilters()}
    </div>
  )

  // --- Jobs View Renderers ---

  renderJobsSuccessView = () => {
    const {jobsList} = this.state
    return (
      <ul className="jobs-list">
        {jobsList.map(job => (
          <JobCard jobData={job} key={job.id} />
        ))}
      </ul>
    )
  }

  renderNoJobsView = () => (
    <div className="no-jobs-view-container">
      <img
        src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
        alt="no jobs"
        className="no-jobs-img"
      />
      <h1 className="no-jobs-heading">No Jobs Found</h1>
      <p className="no-jobs-description">
        We could not find any jobs. Try other filters.
      </p>
    </div>
  )

  renderJobsFailureView = () => (
    <div className="jobs-failure-view-container">
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
        className="jobs-failure-img"
      />
      <h1 className="jobs-failure-heading">Oops! Something Went Wrong</h1>
      <p className="jobs-failure-description">
        We cannot seem to find the page you're looking for.
      </p>
      <button
        type="button"
        className="jobs-retry-button"
        onClick={this.getJobs}
      >
        Retry
      </button>
    </div>
  )

  renderJobsLoadingView = () => (
    <div className="jobs-loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
    </div>
  )

  renderAllJobs = () => {
    const {jobsApiStatus} = this.state
    switch (jobsApiStatus) {
      case apiStatusConstants.success:
        return this.renderJobsSuccessView()
      case apiStatusConstants.noJobs:
        return this.renderNoJobsView()
      case apiStatusConstants.failure:
        return this.renderJobsFailureView()
      case apiStatusConstants.inProgress:
        return this.renderJobsLoadingView()
      default:
        return null
    }
  }

  render() {
    return (
      <>
        <Header />
        <div className="jobs-route-container">
          {/* Search Input for Mobile View */}
          <div className="jobs-search-input-mobile">
            {this.renderSearchInput()}
          </div>
          <div className="jobs-content-container">
            <div className="jobs-sidebar-section">
              {this.renderFiltersGroup()}
            </div>
            <div className="jobs-main-section">
              {/* Search Input for Desktop View */}
              <div className="jobs-search-input-desktop">
                {this.renderSearchInput()}
              </div>
              {this.renderAllJobs()}
            </div>
          </div>
        </div>
      </>
    )
  }
}

export default Jobs
