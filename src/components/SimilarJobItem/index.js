import {AiFillStar} from 'react-icons/ai'
import {MdLocationOn} from 'react-icons/md'
import {BsBriefcaseFill} from 'react-icons/bs'

import './index.css'

const SimilarJobItem = props => {
  const {jobDetails} = props
  const {
    companyLogoUrl,
    title,
    rating,
    location,
    employmentType,
    jobDescription,
  } = jobDetails

  return (
    <li className="similar-job-list-item">
      <div className="similar-job-header">
        <img
          src={companyLogoUrl}
          alt="similar job company logo"
          className="similar-job-company-logo"
        />
        <div className="similar-job-title-rating-container">
          <h1 className="similar-job-title">{title}</h1>
          <div className="similar-job-rating-container">
            <AiFillStar className="similar-job-star-icon" />
            <p className="similar-job-rating">{rating}</p>
          </div>
        </div>
      </div>
      <h1 className="similar-job-description-heading">Description</h1>
      <p className="similar-job-description">{jobDescription}</p>
      <div className="similar-job-details-container">
        <div className="similar-job-icon-text-container">
          <MdLocationOn className="similar-job-location-icon" />
          <p className="similar-job-detail-text">{location}</p>
        </div>
        <div className="similar-job-icon-text-container">
          <BsBriefcaseFill className="similar-job-briefcase-icon" />
          <p className="similar-job-detail-text">{employmentType}</p>
        </div>
      </div>
    </li>
  )
}

export default SimilarJobItem
